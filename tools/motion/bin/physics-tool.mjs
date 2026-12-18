import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { simulate, trajectoryToScene } from "../lib/physics.mjs";
import { buildAnimatedSvg, buildSceneFrames } from "../lib/anim.mjs";
import { encodeGif } from "../lib/gif.mjs";
import {
  bridgeTempPath,
  confirmInstall,
  engineInfo,
  enginesReport,
  executeInstall,
  installPlan,
  requireEngineId,
  runBridge,
} from "../lib/engines.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(motionDir, "..", "..");
const scenesDir = path.join(motionDir, "scenes");
const defaultOutDir = path.join(repoRoot, "docs", "showcase", "assets", "physics");

const HELP = `Usage: node tools/motion/bin/physics-tool.mjs <command> [options]

Corbi rigid-body physics: deterministic 2D impulse solver (built in) ->
trajectory JSON, animated SVG replay, GIF replay.
Engine bridges (install-gated, ask the human first):
  rapier  https://github.com/dimforge/rapier      (npm @dimforge/rapier3d-compat)
  box2d   https://github.com/erincatto/box2d      (npm planck, Box2D JS port)
  mujoco  https://github.com/google-deepmind/mujoco (pip mujoco)

Commands:
  check [--strict]              Report built-in solver + bridge availability
  engines                       List engines, upstream, install status
  install --engine <id> [--yes] Install a bridge into gitignored tools/motion/.bin
                                ASKS PERMISSION first (--yes asserts the human agreed)
  scenes                        List physics scenes
  run <scene> [--out dir] [--engine corbi|rapier|box2d|mujoco] [--no-gif]
                                Simulate -> .trajectory.json, .replay.svg, .replay.gif
                                (default out: docs/showcase/assets/physics)

Options:
  --help
`;

function parseArgs(argv) {
  const args = { command: null, positional: [], out: null, engine: "corbi", gifEnabled: true, yes: false, strict: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--yes") args.yes = true;
    else if (a === "--no-gif") args.gifEnabled = false;
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--engine") args.engine = argv[++i];
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else args.positional.push(a);
  }
  args.command = args.positional[0];
  args.positional = args.positional.slice(1);
  return args;
}

function sceneNames() {
  if (!existsSync(scenesDir)) return [];
  return readdirSync(scenesDir)
    .filter((name) => name.endsWith(".physics.json"))
    .map((name) => name.slice(0, -13))
    .sort();
}

function loadScene(nameOrPath) {
  if (existsSync(nameOrPath)) return JSON.parse(readFileSync(nameOrPath, "utf8"));
  const file = path.join(scenesDir, `${nameOrPath}.physics.json`);
  if (!existsSync(file)) throw new Error(`Physics scene not found: ${nameOrPath} (run scenes)`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function doctor(args) {
  const names = sceneNames();
  const lines = [];
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);
  if (nodeMajor >= 20) ok("node", `${process.version} (>=20)`);
  else bad("node", `${process.version} (need >=20)`);
  if (names.length > 0) ok("scenes", `${names.length} in ${scenesDir}: ${names.join(", ")}`);
  else bad("scenes", `none in ${scenesDir}`);
  ok("solver", "corbi 2D impulse solver: SAT manifolds, friction, restitution, distance joints, 120 Hz");
  console.log(lines.join("\n"));
  console.log("");
  console.log(enginesReport());
  const usable = nodeMajor >= 20 && names.length > 0;
  if (args.strict && !usable) {
    console.error("\n--strict: built-in physics tool is not usable.");
    return 1;
  }
  return usable ? 0 : 1;
}

function listScenes() {
  const names = sceneNames();
  for (const name of names) {
    const scene = loadScene(name);
    let joints = 0;
    if (scene.joints !== undefined) joints = scene.joints.length;
    console.log(`${scene.name.padEnd(12)} ${String(scene.bodies.length).padStart(2)} bodies ${String(joints).padStart(2)} joints  ${scene.duration}s  ${scene.kind}`);
  }
  console.log(`${names.length} scenes in ${scenesDir}`);
  return 0;
}

function summarize(scene, trajectory) {
  let maxSpeed = 0;
  let last = trajectory.frames[trajectory.frames.length - 1];
  let first = trajectory.frames[0];
  const dt = trajectory.frames.length > 1 ? trajectory.frames[1].t - trajectory.frames[0].t : 1;
  for (let f = 1; f < trajectory.frames.length; f++) {
    const prev = trajectory.frames[f - 1];
    const cur = trajectory.frames[f];
    for (let b = 0; b < cur.bodies.length; b++) {
      if (trajectory.bodies[b].static) continue;
      const dx = cur.bodies[b][0] - prev.bodies[b][0];
      const dy = cur.bodies[b][1] - prev.bodies[b][1];
      const speed = Math.hypot(dx, dy) / dt;
      if (speed > maxSpeed) maxSpeed = speed;
    }
  }
  const endSpeeds = [];
  const lastPrev = trajectory.frames[trajectory.frames.length - 2];
  for (let b = 0; b < last.bodies.length; b++) {
    if (trajectory.bodies[b].static) continue;
    const dx = last.bodies[b][0] - lastPrev.bodies[b][0];
    const dy = last.bodies[b][1] - lastPrev.bodies[b][1];
    endSpeeds.push(Math.hypot(dx, dy) / dt);
  }
  const movingAtEnd = endSpeeds.filter((s) => s > 0.15).length;
  let displacement = 0;
  for (let b = 0; b < last.bodies.length; b++) {
    if (trajectory.bodies[b].static) continue;
    displacement = Math.max(displacement, Math.hypot(last.bodies[b][0] - first.bodies[b][0], last.bodies[b][1] - first.bodies[b][1]));
  }
  return { maxSpeed, movingAtEnd, dynamic: endSpeeds.length, displacement };
}

function runCommand(args) {
  if (args.positional.length === 0) throw new Error("run needs a physics scene (run scenes)");
  const engine = requireEngineId(args.engine);
  const scene = loadScene(args.positional[0]);
  let trajectory;
  if (engine === "corbi") {
    trajectory = simulate(scene);
  } else {
    const temp = bridgeTempPath(scene.name);
    runBridge(engine, path.resolve(args.positional[0].endsWith(".json") ? args.positional[0] : path.join(scenesDir, `${args.positional[0]}.physics.json`)), temp);
    trajectory = JSON.parse(readFileSync(temp, "utf8"));
    rmSync(temp, { force: true });
  }
  let outDir = defaultOutDir;
  if (args.out !== null) outDir = args.out;
  const out = path.resolve(outDir);
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, `${scene.name}.trajectory.json`), `${JSON.stringify(trajectory)}\n`, "utf8");
  const replayScene = trajectoryToScene(scene, trajectory);
  const svg = buildAnimatedSvg(replayScene);
  if (svg.includes("NaN")) throw new Error(`${scene.name}: replay SVG contains NaN`);
  writeFileSync(path.join(out, `${scene.name}.replay.svg`), svg, "utf8");
  let gifBytes = 0;
  if (args.gifEnabled) {
    const frames = buildSceneFrames(replayScene, 2);
    const gif = encodeGif(frames, { delayCentiseconds: Math.round(100 / trajectory.fps), loop: 0, maxColors: 96 });
    writeFileSync(path.join(out, `${scene.name}.replay.gif`), gif);
    gifBytes = gif.length;
  }
  const stats = summarize(scene, trajectory);
  console.log(`ok ${scene.name} [engine ${engine}]: ${trajectory.bodies.length} bodies, ${trajectory.frames.length} frames, ${trajectory.events.length} contact events`);
  console.log(`   max speed ${stats.maxSpeed.toFixed(2)} m/s, displacement ${stats.displacement.toFixed(2)} m, moving at end ${stats.movingAtEnd}/${stats.dynamic}`);
  console.log(`   trajectory -> ${path.join(out, `${scene.name}.trajectory.json`)}`);
  console.log(`   replay svg -> ${path.join(out, `${scene.name}.replay.svg`)} (${svg.length} bytes)`);
  if (args.gifEnabled) console.log(`   replay gif -> ${path.join(out, `${scene.name}.replay.gif`)} (${gifBytes} bytes)`);
  return 0;
}

async function installCommand(args) {
  if (args.positional.length === 0) throw new Error("install needs --engine rapier|box2d|mujoco");
  const engine = requireEngineId(args.positional[0]);
  if (engine === "corbi") throw new Error("corbi is built in; nothing to install");
  const steps = installPlan(engine);
  console.log(`Install plan for ${engine} (nothing runs until you confirm):`);
  steps.forEach((label, i) => console.log(` ${i + 1}. ${label}`));
  const info = engineInfo(engine);
  console.log(` upstream: ${info.upstream}`);
  if (!(await confirmInstall(engine, args.yes))) {
    console.error("Not installing — ask the human first, then re-run with --yes or confirm at the prompt.");
    return 2;
  }
  return executeInstall(engine);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.command) {
    console.log(HELP);
    return args.help ? 0 : 2;
  }
  if (args.command === "check") return doctor(args);
  if (args.command === "engines") {
    console.log(enginesReport());
    return 0;
  }
  if (args.command === "install") return installCommand(args);
  if (args.command === "scenes") return listScenes();
  if (args.command === "run") return runCommand(args);
  throw new Error(`Unknown command: ${args.command} (see --help)`);
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
