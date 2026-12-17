import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createInterface } from "node:readline/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const svgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localBinDir = path.join(svgDir, ".bin");
const artifactsDir = path.join(svgDir, "artifacts");
const INKSCAPE_RELEASE = "1.4.4";
const INKSCAPE_PORTABLE_PAGE = `https://inkscape.org/release/inkscape-${INKSCAPE_RELEASE}/windows/64-bit/compressed-7z/dl/`;
const SEVEN_ZIP_STANDALONE = "https://www.7-zip.org/a/7zr.exe";

const HELP = `Usage: node tools/svg/bin/svg-tool.mjs <command> [options]

Inkscape wrapper for Corbi SVG work.
Upstream (GitLab): https://gitlab.com/inkscape/inkscape
Downloads/site:    https://inkscape.org/

Commands:
  check                     Locate the Inkscape CLI and report its version
                            (--strict: exit 1 when Inkscape is unavailable)
  install                   Install portable Inkscape into tools/svg/.bin.
                            ASKS PERMISSION first (--yes asserts the human agreed).
                            Never installs silently and never touches system dirs.
  export <in.svg> [out]     Rasterize an SVG to PNG via Inkscape
                            (--width N, --height N, --dpi N; default out: artifacts/)
  optimize <in.svg> [out]   Plain-SVG export (strips editor metadata)
                            (default out: artifacts/<name>.svg)
  run -- <args...>          Passthrough to the Inkscape CLI

Options:
  --out <path>              Output file (export/optimize)
  --width <n>               Export width in px
  --height <n>              Export height in px
  --dpi <n>                 Export DPI
  --yes                     (install) assert the human gave permission
  --strict                  (check) exit 1 unless Inkscape is usable
  --help
`;

function parseArgs(argv) {
  const args = {
    command: null,
    input: null,
    out: null,
    width: null,
    height: null,
    dpi: null,
    passthrough: null,
    yes: false,
    strict: false,
    help: false,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      args.passthrough = argv.slice(i + 1);
      break;
    }
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--yes") args.yes = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice(6);
    else if (a === "--width") args.width = Number(argv[++i]);
    else if (a.startsWith("--width=")) args.width = Number(a.slice(8));
    else if (a === "--height") args.height = Number(argv[++i]);
    else if (a.startsWith("--height=")) args.height = Number(a.slice(9));
    else if (a === "--dpi") args.dpi = Number(argv[++i]);
    else if (a.startsWith("--dpi=")) args.dpi = Number(a.slice(6));
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else rest.push(a);
  }
  args.command = rest[0];
  args.input = rest[1];
  if (rest[2]) {
    if (args.out === null) args.out = rest[2];
  }
  for (const [flag, value] of [["--width", args.width], ["--height", args.height], ["--dpi", args.dpi]]) {
    if (value !== null && !(value > 0)) throw new Error(`${flag} must be a positive number`);
  }
  return args;
}

function findOnPath(name) {
  const exts = process.platform === "win32" ? [".com", ".exe", ".cmd", ".bat", ""] : [""];
  let rawPath = "";
  if (process.env.PATH) rawPath = process.env.PATH;
  else if (process.env.Path) rawPath = process.env.Path;
  const dirs = rawPath.split(process.platform === "win32" ? ";" : ":").filter(Boolean);
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${name}${ext}`);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function cliNames() {
  if (process.platform === "win32") return ["inkscape.com", "inkscape.exe"];
  return ["inkscape"];
}

function localCandidates() {
  const list = [];
  for (const name of cliNames()) {
    list.push(path.join(localBinDir, "inkscape", "bin", name));
    list.push(path.join(localBinDir, "bin", name));
    list.push(path.join(localBinDir, name));
  }
  return list;
}

function standardCandidates() {
  const list = [];
  if (process.platform === "win32") {
    if (process.env.ProgramFiles) {
      list.push(path.join(process.env.ProgramFiles, "Inkscape", "bin", "inkscape.com"));
      list.push(path.join(process.env.ProgramFiles, "Inkscape", "bin", "inkscape.exe"));
    }
  }
  if (process.platform === "darwin") {
    list.push("/Applications/Inkscape.app/Contents/MacOS/inkscape");
  }
  return list;
}

function resolveInkscape() {
  const fromEnv = process.env.INKSCAPE_PATH;
  if (fromEnv) {
    if (existsSync(fromEnv)) return { path: fromEnv, source: "env INKSCAPE_PATH" };
    return { path: null, source: `env INKSCAPE_PATH (path does not exist: ${fromEnv})` };
  }
  for (const candidate of localCandidates()) {
    if (existsSync(candidate)) return { path: candidate, source: "tools/svg/.bin" };
  }
  for (const name of cliNames()) {
    const found = findOnPath(name);
    if (found) return { path: found, source: "PATH" };
  }
  for (const candidate of standardCandidates()) {
    if (existsSync(candidate)) return { path: candidate, source: "standard install dir" };
  }
  return { path: null, source: "not found" };
}

function versionOf(command) {
  let out = "";
  try {
    const r = spawnSync(command, ["--version"], { encoding: "utf8", timeout: 30000 });
    if (r.stdout) out += r.stdout;
    if (r.stderr) out += r.stderr;
  } catch {
    out = "";
  }
  const trimmed = out.trim();
  if (trimmed === "") return null;
  const first = trimmed.split("\n")[0];
  if (first === undefined) return null;
  const value = first.trim();
  if (value === "") return null;
  return value;
}

function doctor(args) {
  const resolved = resolveInkscape();
  const lines = [];
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  (nodeMajor >= 20 ? ok : bad)("node", `${process.version} (need >=20)`);

  if (resolved.path) {
    const v = versionOf(resolved.path);
    if (v) ok("inkscape", `${resolved.path} (${resolved.source}) — ${v}`);
    else bad("inkscape", `${resolved.path} (${resolved.source}) — --version gave no output`);
  } else {
    bad("inkscape", `not found (${resolved.source}) — run: node tools/svg/bin/svg-tool.mjs install`);
  }

  lines.push("");
  lines.push("upstream (GitLab): https://gitlab.com/inkscape/inkscape");
  lines.push("downloads:         https://inkscape.org/release/");
  console.log(lines.join("\n"));

  const usable = resolved.path !== null && versionOf(resolved.path) !== null;
  if (args.strict && !usable) {
    console.error("\n--strict: Inkscape is not usable (see above).");
    return 1;
  }
  return usable ? 0 : 1;
}

function installSteps() {
  if (process.platform !== "win32") {
    return [
      {
        label: "install Inkscape with your package manager or the download for your OS from https://inkscape.org/release/ (macOS: brew install --cask inkscape; Debian/Ubuntu: sudo apt install inkscape)",
        kind: "manual",
      },
    ];
  }
  return [
    {
      label: `read the portable download link from ${INKSCAPE_PORTABLE_PAGE}`,
      kind: "resolve-portable",
    },
    {
      label: `download the Inkscape ${INKSCAPE_RELEASE} Windows x64 portable .7z into a temp folder`,
      kind: "download",
    },
    {
      label: "extract the .7z into tools/svg/.bin (uses 7z on PATH / Program Files, else 7zr.exe)",
      kind: "extract-7z",
    },
  ];
}

async function confirmInstall(args) {
  if (args.yes) return true;
  if (!process.stdin.isTTY) {
    console.error("\nNothing was installed. This tool asks the human before installing:");
    console.error("ask the user, then re-run with: node tools/svg/bin/svg-tool.mjs install --yes");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question("Install portable Inkscape into tools/svg/.bin? Type y to continue: ");
    return ["y", "yes"].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

function findSevenZip() {
  if (process.platform === "win32") {
    if (process.env.ProgramFiles) {
      const standard = path.join(process.env.ProgramFiles, "7-Zip", "7z.exe");
      if (existsSync(standard)) return { path: standard, source: "standard install dir" };
    }
  }
  for (const name of ["7z", "7za", "7zr"]) {
    const found = findOnPath(name);
    if (found) return { path: found, source: "PATH" };
  }
  return null;
}

async function resolvePortableUrl() {
  const res = await fetch(INKSCAPE_PORTABLE_PAGE);
  if (!res.ok) {
    console.error(`Release page failed: ${res.status} ${INKSCAPE_PORTABLE_PAGE}`);
    return null;
  }
  const html = await res.text();
  const match = html.match(/href="(\/gallery\/item\/[^"]+\.7z)"/);
  if (match === null) {
    console.error(`No .7z link found on ${INKSCAPE_PORTABLE_PAGE} — download manually from https://inkscape.org/release/`);
    return null;
  }
  return new URL(match[1], "https://inkscape.org").toString();
}

async function executeInstall(args) {
  const workDir = path.join(tmpdir(), "corbi-inkscape-install");
  mkdirSync(workDir, { recursive: true });
  mkdirSync(localBinDir, { recursive: true });

  console.log(`\n— resolve portable download link from ${INKSCAPE_PORTABLE_PAGE}`);
  const url = await resolvePortableUrl();
  if (url === null) return 1;
  console.log(`  ${url}`);

  console.log("\n— download portable archive");
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`Download failed: ${res.status} ${url}`);
    return 1;
  }
  const archive = path.join(workDir, "inkscape-portable.7z");
  writeFileSync(archive, Buffer.from(await res.arrayBuffer()));

  console.log("\n— extract into tools/svg/.bin");
  let sevenZip = findSevenZip();
  if (sevenZip === null) {
    console.log(`  no 7z found — downloading 7zr.exe from ${SEVEN_ZIP_STANDALONE}`);
    const r = await fetch(SEVEN_ZIP_STANDALONE);
    if (!r.ok) {
      console.error(`7zr download failed: ${r.status} ${SEVEN_ZIP_STANDALONE}`);
      return 1;
    }
    const standalone = path.join(workDir, "7zr.exe");
    writeFileSync(standalone, Buffer.from(await r.arrayBuffer()));
    sevenZip = { path: standalone, source: "downloaded 7zr.exe" };
  }
  console.log(`  using 7z: ${sevenZip.path} (${sevenZip.source})`);
  const extract = spawnSync(sevenZip.path, ["x", "-y", `-o${localBinDir}`, archive], { stdio: "inherit" });
  if (extract.status !== 0) {
    console.error(`Extraction failed. Extract ${archive} manually into ${localBinDir}`);
    return 1;
  }

  const resolved = resolveInkscape();
  if (resolved.path === null) {
    console.error(`Inkscape CLI not found after extraction — expected one of: ${localCandidates().join(", ")}`);
    return 1;
  }
  console.log("\nInstalled. Re-running check:");
  return doctor({ ...args, strict: false });
}

function requireInkscape() {
  const resolved = resolveInkscape();
  if (resolved.path === null) {
    throw new Error(`Inkscape not found (${resolved.source}). Install it (asks permission first): node tools/svg/bin/svg-tool.mjs install`);
  }
  return resolved.path;
}

function stamp() {
  return new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
}

function outputPath(args, extension) {
  if (args.out) {
    const explicit = path.resolve(args.out);
    mkdirSync(path.dirname(explicit), { recursive: true });
    return explicit;
  }
  mkdirSync(artifactsDir, { recursive: true });
  const base = path.basename(args.input, path.extname(args.input));
  return path.join(artifactsDir, `${base}-${stamp()}.${extension}`);
}

function requireOutput(out) {
  if (!existsSync(out)) throw new Error(`Inkscape reported success but did not write ${out}`);
  console.log(out);
}

function runInkscape(command, argv) {
  const result = spawnSync(command, argv, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status === null) return 1;
  return result.status;
}

function requireInput(args) {
  if (args.input === null) throw new Error(`${args.command} needs an input SVG: node tools/svg/bin/svg-tool.mjs ${args.command} <in.svg> [out]`);
  if (!existsSync(args.input)) throw new Error(`Input file not found: ${args.input}`);
  return args.input;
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
    steps.forEach((s, i) => console.log(` ${i + 1}. ${s.label}`));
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

  if (args.command === "export") {
    const input = requireInput(args);
    const out = outputPath(args, "png");
    const inkscape = requireInkscape();
    const argv = [input, "--export-type=png", `--export-filename=${out}`];
    if (args.width !== null) argv.push(`--export-width=${args.width}`);
    if (args.height !== null) argv.push(`--export-height=${args.height}`);
    if (args.dpi !== null) argv.push(`--export-dpi=${args.dpi}`);
    const code = runInkscape(inkscape, argv);
    if (code === 0) requireOutput(out);
    return code;
  }

  if (args.command === "optimize") {
    const input = requireInput(args);
    const out = outputPath(args, "svg");
    const inkscape = requireInkscape();
    const code = runInkscape(inkscape, [input, "--export-plain-svg", `--export-filename=${out}`]);
    if (code === 0) requireOutput(out);
    return code;
  }

  if (args.command === "run") {
    if (args.passthrough === null || args.passthrough.length === 0) {
      throw new Error("run needs args: node tools/svg/bin/svg-tool.mjs run -- <args...>");
    }
    return runInkscape(requireInkscape(), args.passthrough);
  }

  throw new Error(`Unknown command: ${args.command} (see --help)`);
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
