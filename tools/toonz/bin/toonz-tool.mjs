import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const toonzDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localBinDir = path.join(toonzDir, ".bin");
const UPSTREAM = "https://github.com/opentoonz/opentoonz";

function valueOr(value, replacement) {
  if (value === undefined) return replacement;
  return value;
}

function valueOrNull(value, replacement) {
  if (value === null) return replacement;
  return value;
}

function valueOrAbsent(value, replacement) {
  if (value === undefined) return replacement;
  if (value === null) return replacement;
  return value;
}

function numberOrNull(value) {
  const raw = valueOrAbsent(value, null);
  if (raw === null) return null;
  return Number(raw);
}
const RELEASES_API = "https://api.github.com/repos/opentoonz/opentoonz/releases/latest";

const HELP = `Usage: node tools/toonz/bin/toonz-tool.mjs <command> [options]

OpenToonz bridge for 2D animation: scene inspection + tcomposer render + passthrough.
Upstream: https://github.com/opentoonz/opentoonz

Commands:
  check [--strict]              Locate tcomposer + toonz (local .bin, PATH, standard dirs)
  install [--yes]               Install OpenToonz into tools/toonz/.bin (portable extraction).
                                ASKS PERMISSION first (--yes asserts the human agreed).
  inspect <file.tnz> [--json]   Parse a text TNZ scene XML: columns, levels, frame range,
                                fps, resolution, missing level drawings
  render <file.tnz> --out dir   Render with tcomposer into a PNG sequence
                                [--from N] [--to N]
  run -- <args...>              Passthrough to the tcomposer CLI
  gui -- <args...>              Launch the OpenToonz editor binary (toonz)

Options:
  --out <dir>                   Render output directory
  --from <frame> --to <frame>   Render frame sub-range
  --json                        (inspect) print JSON
  --yes                         (install) assert the human gave permission
  --strict                      (check) exit 1 unless tcomposer + toonz are usable
  --help
`;

function parseArgs(argv) {
  const args = { command: null, positional: [], out: null, from: null, to: null, json: false, yes: false, strict: false, passthrough: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      args.passthrough = argv.slice(i + 1);
      break;
    }
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--json") args.json = true;
    else if (a === "--yes") args.yes = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice(6);
    else if (a === "--from") args.from = Number(argv[++i]);
    else if (a.startsWith("--from=")) args.from = Number(a.slice(7));
    else if (a === "--to") args.to = Number(argv[++i]);
    else if (a.startsWith("--to=")) args.to = Number(a.slice(5));
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else args.positional.push(a);
  }
  args.command = args.positional[0];
  args.positional = args.positional.slice(1);
  return args;
}

function exeNames(name) {
  if (process.platform === "win32") return [`${name}.exe`, `${name}.com`, name];
  return [name];
}

function findOnPath(name) {
  const exts = process.platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const rawPath = valueOr(process.env.PATH, "");
  for (const dir of rawPath.split(path.delimiter).filter(Boolean)) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${name}${ext}`);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function walkForBinary(root, names, depth) {
  if (!existsSync(root) || depth < 0) return null;
  const stack = [{ dir: root, level: 0 }];
  while (stack.length > 0) {
    const current = stack.shift();
    let entries;
    try {
      entries = readdirSync(current.dir, { withFileTypes: true });
    } catch (error) {
      throw new Error(`Cannot read ${current.dir}: ${error.message}`);
    }
    for (const entry of entries) {
      const full = path.join(current.dir, entry.name);
      if (entry.isDirectory()) {
        if (current.level < depth && !entry.name.startsWith(".")) stack.push({ dir: full, level: current.level + 1 });
        continue;
      }
      if (names.includes(entry.name.toLowerCase())) return full;
    }
  }
  return null;
}

function standardDirs() {
  const list = [];
  if (process.platform === "win32") {
    for (const base of [process.env.ProgramFiles, process.env["ProgramFiles(x86)"]]) {
      if (base === undefined) continue;
      if (existsSync(base)) {
        for (const entry of readdirSync(base)) {
          if (entry.toLowerCase().startsWith("opentoonz")) list.push(path.join(base, entry));
        }
      }
    }
  }
  if (process.platform === "darwin") list.push("/Applications/OpenToonz.app/Contents/MacOS");
  return list;
}

function resolveBinary(name) {
  const envName = "OPENTOONZ_BIN_DIR";
  const envDir = process.env[envName];
  if (envDir !== undefined) {
    if (!existsSync(envDir)) return { path: null, source: `env ${envName} (does not exist: ${envDir})` };
    const found = walkForBinary(envDir, exeNames(name), 3);
    if (found !== null) return { path: found, source: `env ${envName}` };
    return { path: null, source: `env ${envName} (no ${name} under ${envDir})` };
  }
  const local = walkForBinary(localBinDir, exeNames(name), 4);
  if (local !== null) return { path: local, source: "tools/toonz/.bin" };
  const onPath = findOnPath(name);
  if (onPath !== null) return { path: onPath, source: "PATH" };
  for (const dir of standardDirs()) {
    const found = walkForBinary(dir, exeNames(name), 3);
    if (found !== null) return { path: found, source: "standard install dir" };
  }
  return { path: null, source: "not found" };
}

function versionOf(command) {
  const result = spawnSync(command, ["-version"], { encoding: "utf8", timeout: 20000 });
  const output = `${result.stdout}${result.stderr}`.trim();
  if (output === "") return null;
  const first = output.split("\n")[0].trim();
  if (first === "") return null;
  return first;
}

function doctor(args) {
  const tcomposer = resolveBinary("tcomposer");
  const toonz = resolveBinary("toonz");
  const lines = [];
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  (nodeMajor >= 20 ? ok : bad)("node", `${process.version} (need >=20)`);
  for (const [label, resolved] of [["tcomposer", tcomposer], ["toonz", toonz]]) {
    if (resolved.path === null) bad(label, `not found (${resolved.source}) — run: node tools/toonz/bin/toonz-tool.mjs install`);
    else {
      const version = versionOf(resolved.path);
      if (version === null) ok(label, `${resolved.path} (${resolved.source})`);
      else ok(label, `${resolved.path} (${resolved.source}) — ${version}`);
    }
  }
  lines.push("");
  lines.push(`upstream: ${UPSTREAM}`);
  console.log(lines.join("\n"));
  const usable = tcomposer.path !== null;
  const strictOk = tcomposer.path !== null && toonz.path !== null;
  if (args.strict && !strictOk) {
    console.error("\n--strict: OpenToonz toolchain is not fully usable (see above).");
    return 1;
  }
  return usable ? 0 : 1;
}

function installSteps() {
  if (process.platform !== "win32") {
    return [
      {
        label: `install OpenToonz from ${UPSTREAM}/releases (macOS/Linux packages) or build from source, then put tcomposer + toonz on PATH or set OPENTOONZ_BIN_DIR`,
        kind: "manual",
      },
    ];
  }
  return [
    {
      label: `resolve the latest Windows installer asset from ${RELEASES_API}`,
      kind: "resolve-release",
    },
    {
      label: "download the official OpenToonz Windows installer into a temp folder",
      kind: "download",
    },
    {
      label: "extract the installer into tools/toonz/.bin (innoextract when Inno Setup; otherwise run the installer once and set OPENTOONZ_BIN_DIR)",
      kind: "extract",
    },
  ];
}

async function confirmInstall(args) {
  if (args.yes) return true;
  if (!process.stdin.isTTY) {
    console.error("\nNothing installed. This tool asks the human before installing:");
    console.error("ask the user, then re-run with: node tools/toonz/bin/toonz-tool.mjs install --yes");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question("Install OpenToonz into tools/toonz/.bin? Type y to continue: ");
    return ["y", "yes"].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

async function resolveReleaseAsset() {
  const response = await fetch(RELEASES_API, { headers: { "User-Agent": "corbi-motion-toonz-tool" } });
  if (!response.ok) {
    console.error(`GitHub release lookup failed: ${response.status} ${RELEASES_API}`);
    return null;
  }
  const release = await response.json();
  const asset = release.assets.find((entry) => /win/i.test(entry.name) && /\.(exe|msi|zip)$/i.test(entry.name));
  if (asset === undefined) {
    console.error(`No Windows asset found in release ${release.tag_name} — install manually from ${UPSTREAM}/releases`);
    return null;
  }
  return { name: asset.name, url: asset.browser_download_url, tag: release.tag_name };
}

async function executeInstall(args) {
  const workDir = path.join(tmpdir(), "corbi-opentoonz-install");
  mkdirSync(workDir, { recursive: true });
  mkdirSync(localBinDir, { recursive: true });
  console.log(`\n— resolve latest Windows asset from ${RELEASES_API}`);
  const asset = await resolveReleaseAsset();
  if (asset === null) return 1;
  console.log(`  ${asset.tag}: ${asset.name}`);
  const download = path.join(workDir, asset.name);
  console.log("\n— download installer");
  const response = await fetch(asset.url);
  if (!response.ok) {
    console.error(`Download failed: ${response.status} ${asset.url}`);
    return 1;
  }
  const { writeFileSync } = await import("node:fs");
  writeFileSync(download, Buffer.from(await response.arrayBuffer()));
  console.log("\n— extract into tools/toonz/.bin");
  if (asset.name.toLowerCase().endsWith(".zip")) {
    const unzip = spawnSync("tar", ["-xf", download, "-C", localBinDir], { stdio: "inherit" });
    if (unzip.status !== 0) {
      console.error(`Unzip failed. Extract ${download} into ${localBinDir} manually.`);
      return 1;
    }
  } else {
    const inno = findOnPath("innoextract");
    if (inno === null) {
      console.error("innoextract is not on PATH; extract the installer manually into tools/toonz/.bin or run it once and set OPENTOONZ_BIN_DIR.");
      return 1;
    }
    const extract = spawnSync(inno, ["-e", "-d", localBinDir, download], { stdio: "inherit" });
    if (extract.status !== 0) {
      console.error(`Extraction failed. Run manually: innoextract -e -d "${localBinDir}" "${download}"`);
      return 1;
    }
  }
  console.log("\nInstalled. Re-running check:");
  return doctor({ ...args, strict: false });
}

function parseAttributes(tag) {
  const attributes = {};
  const pattern = /([a-zA-Z][\w-]*)="([^"]*)"/g;
  let match = pattern.exec(tag);
  while (match !== null) {
    attributes[match[1]] = match[2];
    match = pattern.exec(tag);
  }
  return attributes;
}

function matchTags(text, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>`, "g");
  const out = [];
  let match = pattern.exec(text);
  while (match !== null) {
    out.push(parseAttributes(match[0]));
    match = pattern.exec(text);
  }
  return out;
}

function resolveDrawingPath(rawPath, projectDir) {
  if (rawPath.startsWith("+")) return path.join(projectDir, rawPath.slice(1));
  if (rawPath.startsWith("$scenefolder")) return path.join(projectDir, rawPath.slice(13).replace(/^[/\\]/, ""));
  return rawPath;
}

function inspectCommand(args) {
  if (args.positional.length === 0) throw new Error("inspect needs a .tnz scene file");
  const file = path.resolve(args.positional[0]);
  if (!existsSync(file)) throw new Error(`Scene not found: ${file}`);
  const text = readFileSync(file, "utf8");
  if (!/<scene\b/.test(text)) {
    throw new Error(`${file}: not a text TNZ scene XML (no <scene> element)`);
  }
  const sceneTag = matchTags(text, "scene")[0];
  const columns = matchTags(text, "column").map((attrs) => ({
    name: valueOr(attrs.name, "(unnamed)"),
    level: valueOrNull(attrs.level, null),
    from: Number(valueOr(attrs.from, 1)),
    to: numberOrNull(attrs.to),
    step: Number(valueOr(attrs.step, 1)),
  }));
  const levels = matchTags(text, "level").map((attrs) => ({
    name: valueOr(attrs.name, "(unnamed)"),
    path: valueOrAbsent(attrs.path, null),
    frames: numberOrNull(attrs.frames),
  }));
  const projectDir = path.dirname(file);
  for (const level of levels) {
    if (level.path === null) {
      level.resolved = null;
      level.exists = false;
      continue;
    }
    const resolved = resolveDrawingPath(level.path, projectDir);
    level.resolved = resolved;
    const directory = path.dirname(resolved);
    const base = path.basename(resolved).replace(/\.[^.]*$/, "").replace(/\.+$/, "");
    let exists = existsSync(resolved);
    if (!exists && existsSync(directory)) {
      const entries = readdirSync(directory);
      exists = entries.some((entry) => entry.startsWith(base));
    }
    level.exists = exists;
  }
  const froms = columns.map((column) => column.from).filter((value) => Number.isFinite(value));
  const tos = columns.map((column) => column.to).filter((value) => value !== null && Number.isFinite(value));
  const report = {
    file,
    fps: numberOrNull(sceneTag.fps),
    width: numberOrNull(sceneTag.width),
    height: numberOrNull(sceneTag.height),
    frameCount: numberOrNull(sceneTag.frameCount),
    columns,
    levels,
    range: {
      from: froms.length === 0 ? null : Math.min(...froms),
      to: tos.length === 0 ? null : Math.max(...tos),
    },
    missingLevels: levels.filter((level) => level.exists === false).map((level) => level.name),
  };
  if (args.json) {
    console.log(JSON.stringify(report, null, 1));
  } else {
    console.log(`scene       ${path.basename(file)}`);
    const frameLabel = valueOrNull(report.frameCount, "?");
    console.log(`format      ${report.width}x${report.height} @ ${report.fps} fps, ${frameLabel} frames`);
    console.log(`columns     ${columns.length} (${columns.map((c) => c.name).join(", ")})`);
    console.log(`levels      ${levels.length}`);
    for (const level of levels) {
      const mark = level.exists ? "✓" : "✗";
      console.log(`  ${mark} ${level.name.padEnd(10)} ${level.path} frames=${level.frames}`);
    }
    console.log(`range       ${report.range.from}..${report.range.to}`);
    console.log(`missing     ${report.missingLevels.length === 0 ? "none" : report.missingLevels.join(", ")}`);
  }
  if (report.missingLevels.length > 0) {
    console.error(`FAIL ${report.missingLevels.length} level drawing sequence(s) missing under ${projectDir}`);
    return 1;
  }
  return 0;
}

function requireTcomposer() {
  const resolved = resolveBinary("tcomposer");
  if (resolved.path === null) {
    throw new Error(`tcomposer not found (${resolved.source}). Install OpenToonz (asks permission first): node tools/toonz/bin/toonz-tool.mjs install`);
  }
  return resolved.path;
}

function renderCommand(args) {
  if (args.positional.length === 0) throw new Error("render needs a .tnz scene file");
  if (args.out === null) throw new Error("render needs --out <dir>");
  const scene = path.resolve(args.positional[0]);
  if (!existsSync(scene)) throw new Error(`Scene not found: ${scene}`);
  const tcomposer = requireTcomposer();
  const outDir = path.resolve(args.out);
  mkdirSync(outDir, { recursive: true });
  const argv = [scene, "-o", outDir];
  if (args.from !== null) argv.push("-from", String(args.from));
  if (args.to !== null) argv.push("-to", String(args.to));
  console.log(`tcomposer ${argv.join(" ")}`);
  const result = spawnSync(tcomposer, argv, { stdio: "inherit" });
  if (result.error) throw result.error;
  return valueOrNull(result.status, 1);
}

function passthroughCommand(args, binaryName) {
  if (args.passthrough === null || args.passthrough.length === 0) {
    throw new Error(`${args.command} needs args: node tools/toonz/bin/toonz-tool.mjs ${args.command} -- <args...>`);
  }
  const resolved = resolveBinary(binaryName);
  if (resolved.path === null) {
    throw new Error(`${binaryName} not found (${resolved.source}). Install OpenToonz (asks permission first): node tools/toonz/bin/toonz-tool.mjs install`);
  }
  const result = spawnSync(resolved.path, args.passthrough, { stdio: "inherit" });
  if (result.error) throw result.error;
  return valueOrNull(result.status, 1);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.command) {
    console.log(HELP);
    return args.help ? 0 : 2;
  }
  if (args.command === "check") return doctor(args);
  if (args.command === "install") {
    const steps = installSteps();
    console.log("Install plan (nothing runs until you confirm):");
    steps.forEach((step, index) => console.log(` ${index + 1}. ${step.label}`));
    if (!(await confirmInstall(args))) {
      console.error("Not installing — ask the human first, then re-run with --yes or confirm at the prompt.");
      return 2;
    }
    if (steps[0].kind === "manual") {
      console.log("\nManual install required on this platform — follow the step above, then re-run check.");
      return 1;
    }
    return executeInstall(args);
  }
  if (args.command === "inspect") return inspectCommand(args);
  if (args.command === "render") return renderCommand(args);
  if (args.command === "run") return passthroughCommand(args, "tcomposer");
  if (args.command === "gui") return passthroughCommand(args, "toonz");
  throw new Error(`Unknown command: ${args.command} (see --help)`);
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
