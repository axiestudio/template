import { existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { valueOr, valueOrNull } from "./values.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const binDir = path.join(motionDir, ".bin");

export const ENGINE_IDS = ["corbi", "rapier", "box2d", "mujoco"];

const SPECS = {
  corbi: {
    label: "Corbi impulse solver (built in, 2D)",
    upstream: "in-repo lib/physics.mjs (Box2D-lite style)",
    step: null,
  },
  rapier: {
    label: "Rapier 3D physics (Dimforge)",
    upstream: "https://github.com/dimforge/rapier",
    step: { kind: "npm", prefix: "rapier", packages: ["@dimforge/rapier3d-compat"] },
  },
  box2d: {
    label: "Box2D (Erin Catto) via planck JS port",
    upstream: "https://github.com/erincatto/box2d",
    step: { kind: "npm", prefix: "box2d", packages: ["planck"] },
  },
  mujoco: {
    label: "MuJoCo (Google DeepMind)",
    upstream: "https://github.com/google-deepmind/mujoco",
    step: { kind: "pip", prefix: "mujoco", packages: ["mujoco"] },
  },
};

export function requireEngineId(id) {
  if (!ENGINE_IDS.includes(id)) throw new Error(`Unknown engine: ${id} (known: ${ENGINE_IDS.join(", ")})`);
  return id;
}

function installPath(id) {
  if (id === "rapier") return path.join(binDir, "rapier", "node_modules", "@dimforge", "rapier3d-compat", "package.json");
  if (id === "box2d") return path.join(binDir, "box2d", "node_modules", "planck", "package.json");
  if (id === "mujoco") return path.join(binDir, "mujoco", "mujoco", "__init__.py");
  return null;
}

export function engineInstalled(id) {
  if (id === "corbi") return true;
  const marker = installPath(id);
  return marker !== null && existsSync(marker);
}

export function engineInfo(id) {
  requireEngineId(id);
  const spec = SPECS[id];
  const steps = [];
  if (spec.step !== null) {
    if (spec.step.kind === "npm") {
      const prefix = path.join(binDir, spec.step.prefix);
      steps.push({ label: `npm install --prefix ${prefix} ${spec.step.packages.join(" ")}`, kind: "npm", prefix, packages: spec.step.packages });
    } else {
      const target = path.join(binDir, spec.step.prefix);
      steps.push({ label: `python -m pip install --target ${target} ${spec.step.packages.join(" ")}`, kind: "pip", target, packages: spec.step.packages });
    }
  }
  return {
    id,
    label: spec.label,
    upstream: spec.upstream,
    installed: engineInstalled(id),
    steps,
    bridge: id === "corbi" ? null : path.join(motionDir, "lib", "bridges", id === "mujoco" ? "mujoco.py" : `${id}.mjs`),
  };
}

export function enginesReport() {
  const lines = [];
  for (const id of ENGINE_IDS) {
    const info = engineInfo(id);
    const mark = info.installed ? "✓" : "-";
    const status = info.installed ? "installed" : "not installed (install-gated)";
    lines.push(`${mark} ${id.padEnd(7)} ${status.padEnd(28)} ${info.label}`);
    lines.push(`         upstream: ${info.upstream}`);
    if (info.steps.length > 0 && !info.installed) lines.push(`         install:  node tools/motion/bin/physics-tool.mjs install --engine ${id}`);
  }
  return lines.join("\n");
}

export function installPlan(id) {
  requireEngineId(id);
  const info = engineInfo(id);
  if (info.id === "corbi") return ["built-in solver is always available — nothing to install"];
  return info.steps.map((s) => s.label);
}

export async function confirmInstall(id, yes) {
  if (yes) return true;
  const readline = await import("node:readline/promises");
  if (!process.stdin.isTTY) {
    console.error(`\nNothing installed. This tool asks the human before installing ${id}:`);
    console.error(`ask the user, then re-run with: node tools/motion/bin/physics-tool.mjs install --engine ${id} --yes`);
    return false;
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(`Install ${id} bridge into tools/motion/.bin? Type y to continue: `);
    const answerText = answer.trim().toLowerCase();
    if (answerText === "y") return true;
    return answerText === "yes";
  } finally {
    rl.close();
  }
}

export function executeInstall(id) {
  requireEngineId(id);
  const info = engineInfo(id);
  if (info.id === "corbi") return 0;
  mkdirSync(binDir, { recursive: true });
  for (const step of info.steps) {
    let result;
    if (step.kind === "npm") {
      mkdirSync(step.prefix, { recursive: true });
      const npm = process.platform === "win32" ? "npm.cmd" : "npm";
      result = spawnSync(npm, ["install", "--prefix", step.prefix, ...step.packages], { stdio: "inherit", shell: process.platform === "win32" });
    } else {
      mkdirSync(step.target, { recursive: true });
      const python = valueOr(process.env.PYTHON, "python");
      result = spawnSync(python, ["-m", "pip", "install", "--target", step.target, ...step.packages], { stdio: "inherit" });
    }
    if (result.error) throw result.error;
    if (result.status !== 0) return valueOrNull(result.status, 1);
  }
  console.log(`\ninstalled ${id}. Status:`);
  console.log(enginesReport());
  return 0;
}

export function runBridge(id, scenePath, trajectoryPath) {
  requireEngineId(id);
  if (id === "corbi") throw new Error("runBridge is for external engines only");
  if (!engineInstalled(id)) {
    throw new Error(`${id} engine is not installed. Install it (asks permission first): node tools/motion/bin/physics-tool.mjs install --engine ${id}`);
  }
  const info = engineInfo(id);
  const env = {};
  for (const key of Object.keys(process.env)) env[key] = process.env[key];
  env.CORBI_MOTION_BIN = binDir;
  let command;
  let args;
  if (id === "mujoco") {
    const python = valueOr(process.env.PYTHON, "python");
    command = python;
    args = [info.bridge, scenePath, trajectoryPath];
    env.PYTHONPATH = path.join(binDir, "mujoco");
  } else {
    command = process.execPath;
    args = [info.bridge, scenePath, trajectoryPath];
  }
  const result = spawnSync(command, args, { stdio: "inherit", env });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${id} bridge failed with exit ${result.status}`);
  return 0;
}

export function bridgeTempPath(name) {
  return path.join(tmpdir(), `corbi-motion-${name}-${process.pid}.trajectory.json`);
}
