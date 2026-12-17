import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createInterface } from "node:readline/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const fontDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(fontDir, "..", "..");
const localBinDir = path.join(fontDir, ".bin");
const generator = path.join(fontDir, "generate_corbi_grotesk.py");
const validator = path.join(fontDir, "validate_corbi_grotesk.py");
const fontsDir = path.join(repoRoot, "app", "frontend", "public", "fonts");
const WEIGHTS = ["Regular", "Medium", "SemiBold", "Bold"];
const FONTFORGE_RELEASE = "https://github.com/fontforge/fontforge/releases/tag/20230101";
const FONTFORGE_INSTALLER = "https://github.com/fontforge/fontforge/releases/download/20230101/FontForge-2023-01-01-Windows.exe";
const INNOEXTRACT_RELEASE = "https://github.com/dscharrer/innoextract/releases/tag/1.9";
const INNOEXTRACT_ZIP = "https://github.com/dscharrer/innoextract/releases/download/1.9/innoextract-1.9-windows.zip";

const HELP = `Usage: node tools/font/bin/font-tool.mjs <command> [options]

FontForge wrapper for the Corbi Grotesk generator (tools/font/generate_corbi_grotesk.py).
Upstream: https://github.com/fontforge/fontforge

Commands:
  check                     Locate ffpython + fontforge and report font outputs
                            (--strict: exit 1 unless both binaries and all weights exist)
  install                   Install portable FontForge into tools/font/.bin.
                            ASKS PERMISSION first (--yes asserts the human agreed).
                            Windows: downloads the 2023-01-01 installer + innoextract 1.9
                            and extracts without admin. Other OS: manual instructions.
  generate [outDir]         Run the generator with ffpython (default outDir:
                            app/frontend/public/fonts)
  validate [outDir]         Metric + coverage check of the generated fonts
                            (advance-box containment, tabular digits, contours);
                            exits 1 on any violation
  run -- <args...>          Passthrough to the FontForge CLI (fontforge)
  python -- <args...>       Passthrough to FontForge's Python (ffpython)

Options:
  --yes                     (install) assert the human gave permission
  --strict                  (check) exit 1 unless the full toolchain is usable
  --out <dir>               (generate) output directory
  --help
`;

function parseArgs(argv) {
  const args = {
    command: null,
    passthrough: null,
    outDir: null,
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
    else if (a === "--out") args.outDir = argv[++i];
    else if (a.startsWith("--out=")) args.outDir = a.slice(6);
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else rest.push(a);
  }
  args.command = rest[0];
  return args;
}

function findOnPath(name) {
  const exts = process.platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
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

function standardDirs() {
  const list = [];
  if (process.platform === "win32") {
    if (process.env.ProgramFiles) list.push(path.join(process.env.ProgramFiles, "FontForgeBuilds", "bin"));
  }
  if (process.platform === "darwin") list.push("/Applications/FontForge.app/Contents/MacOS");
  return list;
}

function localCandidates(name) {
  const exe = process.platform === "win32" ? `${name}.exe` : name;
  return [
    path.join(localBinDir, "app", "bin", exe),
    path.join(localBinDir, "bin", exe),
    path.join(localBinDir, exe),
  ];
}

function resolveBinary(options) {
  if (options.envValue) {
    if (existsSync(options.envValue)) return { path: options.envValue, source: `env ${options.envName}` };
    return { path: null, source: `env ${options.envName} (path does not exist: ${options.envValue})` };
  }
  for (const candidate of localCandidates(options.name)) {
    if (existsSync(candidate)) return { path: candidate, source: "tools/font/.bin" };
  }
  const onPath = findOnPath(options.name);
  if (onPath) return { path: onPath, source: "PATH" };
  for (const dir of standardDirs()) {
    const candidate = path.join(dir, process.platform === "win32" ? `${options.name}.exe` : options.name);
    if (existsSync(candidate)) return { path: candidate, source: "standard install dir" };
  }
  return { path: null, source: "not found" };
}

function resolveAll() {
  return {
    ffpython: resolveBinary({
      name: "ffpython",
      envName: "FONTFORGE_PYTHON",
      envValue: process.env.FONTFORGE_PYTHON,
    }),
    fontforge: resolveBinary({
      name: "fontforge",
      envName: "FONTFORGE_PATH",
      envValue: process.env.FONTFORGE_PATH,
    }),
  };
}

function versionOf(command, args) {
  let out = "";
  try {
    const r = spawnSync(command, args, { encoding: "utf8", timeout: 20000 });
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

function missingWeights() {
  const missing = [];
  for (const style of WEIGHTS) {
    for (const ext of ["ttf", "woff2"]) {
      const file = path.join(fontsDir, `CorbiGrotesk-${style}.${ext}`);
      if (!existsSync(file)) missing.push(`CorbiGrotesk-${style}.${ext}`);
    }
  }
  return missing;
}

function doctor(args) {
  const { ffpython, fontforge } = resolveAll();
  const lines = [];
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  (nodeMajor >= 20 ? ok : bad)("node", `${process.version} (need >=20)`);

  if (ffpython.path) {
    const v = versionOf(ffpython.path, ["--version"]);
    ok("ffpython", `${ffpython.path} (${ffpython.source})${v ? ` — ${v}` : ""}`);
  } else {
    bad("ffpython", `not found (${ffpython.source}) — run: node tools/font/bin/font-tool.mjs install`);
  }

  if (fontforge.path) {
    const v = versionOf(fontforge.path, ["-version"]);
    ok("fontforge", `${fontforge.path} (${fontforge.source})${v ? ` — ${v}` : ""}`);
  } else {
    bad("fontforge", `not found (${fontforge.source}) — run: node tools/font/bin/font-tool.mjs install`);
  }

  if (existsSync(generator)) ok("generator", generator);
  else bad("generator", `missing: ${generator}`);

  const missing = missingWeights();
  if (missing.length === 0) ok("fonts", `${WEIGHTS.length} weights ttf+woff2 in ${fontsDir}`);
  else bad("fonts", `missing in ${fontsDir}: ${missing.join(", ")}`);

  lines.push("");
  lines.push(`upstream: https://github.com/fontforge/fontforge (release used: ${FONTFORGE_RELEASE})`);
  console.log(lines.join("\n"));

  const usable = ffpython.path !== null && existsSync(generator);
  const strictOk = usable && fontforge.path !== null && missing.length === 0;
  if (args.strict && !strictOk) {
    console.error("\n--strict: the FontForge toolchain is not fully usable (see above).");
    return 1;
  }
  return usable ? 0 : 1;
}

function installSteps() {
  if (process.platform !== "win32") {
    return [
      {
        label: `install FontForge with your package manager (macOS: brew install fontforge; Debian/Ubuntu: sudo apt install fontforge) — source ${FONTFORGE_RELEASE}`,
        kind: "manual",
      },
    ];
  }
  return [
    {
      label: `download innoextract 1.9 (${INNOEXTRACT_ZIP}) into a temp folder`,
      kind: "download",
      url: INNOEXTRACT_ZIP,
      asset: "innoextract-1.9-windows.zip",
    },
    {
      label: "unpack innoextract (tar -xf) into the temp folder",
      kind: "unzip-innoextract",
    },
    {
      label: `download portable FontForge 2023-01-01 (${FONTFORGE_INSTALLER}) into the temp folder`,
      kind: "download",
      url: FONTFORGE_INSTALLER,
      asset: "FontForge-2023-01-01-Windows.exe",
    },
    {
      label: `extract FontForge without admin (innoextract -e -d tools/font/.bin) — no system install, nothing on PATH`,
      kind: "innoextract",
    },
  ];
}

async function confirmInstall(args) {
  if (args.yes) return true;
  if (!process.stdin.isTTY) {
    console.error("\nNothing was installed. This tool asks the human before installing:");
    console.error("ask the user, then re-run with: node tools/font/bin/font-tool.mjs install --yes");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question("Install portable FontForge into tools/font/.bin? Type y to continue: ");
    return ["y", "yes"].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

async function downloadTo(url, dest) {
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`Download failed: ${res.status} ${url}`);
    return false;
  }
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return true;
}

async function executeInstall(args) {
  const workDir = path.join(tmpdir(), "corbi-fontforge-install");
  mkdirSync(workDir, { recursive: true });
  mkdirSync(localBinDir, { recursive: true });
  const innoDir = path.join(workDir, "innoextract");
  const installer = path.join(workDir, "FontForge-2023-01-01-Windows.exe");
  const innoZip = path.join(workDir, "innoextract-1.9-windows.zip");

  console.log(`\n— download innoextract 1.9 from ${INNOEXTRACT_RELEASE}`);
  if (!(await downloadTo(INNOEXTRACT_ZIP, innoZip))) return 1;

  console.log("\n— unpack innoextract");
  mkdirSync(innoDir, { recursive: true });
  const unzip = spawnSync("tar", ["-xf", innoZip, "-C", innoDir], { stdio: "inherit" });
  if (unzip.status !== 0) {
    console.error(`Unpack failed. Download ${INNOEXTRACT_ZIP} manually and unzip it into ${innoDir}`);
    return 1;
  }

  console.log(`\n— download FontForge 2023-01-01 from ${FONTFORGE_RELEASE}`);
  if (!(await downloadTo(FONTFORGE_INSTALLER, installer))) return 1;

  console.log("\n— extract FontForge without admin into tools/font/.bin");
  const innoExe = path.join(innoDir, "innoextract.exe");
  if (!existsSync(innoExe)) {
    console.error(`innoextract.exe not found in ${innoDir} — unzip ${INNOEXTRACT_ZIP} there manually.`);
    return 1;
  }
  const extract = spawnSync(innoExe, ["-e", "-d", localBinDir, installer], { stdio: "inherit" });
  if (extract.status !== 0) {
    console.error(`Extraction failed. Run manually: innoextract.exe -e -d "${localBinDir}" "${installer}"`);
    return 1;
  }
  const ffpython = path.join(localBinDir, "app", "bin", "ffpython.exe");
  if (!existsSync(ffpython)) {
    console.error(`FontForge layout unexpected — expected ${ffpython}`);
    return 1;
  }
  console.log("\nInstalled. Re-running check:");
  return doctor({ ...args, strict: false });
}

function requireBinary(resolved, label, hint) {
  if (resolved.path === null) throw new Error(`${label} not found (${resolved.source}). ${hint}`);
  return resolved.path;
}

function exitStatus(result) {
  if (result.status === null) return 1;
  return result.status;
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

  if (args.command === "generate") {
    const ffpython = requireBinary(
      resolveAll().ffpython,
      "ffpython",
      "Install FontForge (asks permission first): node tools/font/bin/font-tool.mjs install",
    );
    if (!existsSync(generator)) throw new Error(`Generator missing: ${generator}`);
    const argv = [generator];
    if (args.outDir) argv.push(args.outDir);
    const result = spawnSync(ffpython, argv, { stdio: "inherit" });
    if (result.error) throw result.error;
    return exitStatus(result);
  }

  if (args.command === "validate") {
    const ffpython = requireBinary(
      resolveAll().ffpython,
      "ffpython",
      "Install FontForge (asks permission first): node tools/font/bin/font-tool.mjs install",
    );
    if (!existsSync(validator)) throw new Error(`Validator missing: ${validator}`);
    const argv = [validator];
    if (args.outDir) argv.push(args.outDir);
    const result = spawnSync(ffpython, argv, { stdio: "inherit" });
    if (result.error) throw result.error;
    return exitStatus(result);
  }

  if (args.command === "run") {
    if (args.passthrough === null || args.passthrough.length === 0) {
      throw new Error("run needs args: node tools/font/bin/font-tool.mjs run -- <args...>");
    }
    const fontforge = requireBinary(
      resolveAll().fontforge,
      "fontforge",
      "Install FontForge (asks permission first): node tools/font/bin/font-tool.mjs install",
    );
    const result = spawnSync(fontforge, args.passthrough, { stdio: "inherit" });
    if (result.error) throw result.error;
    return exitStatus(result);
  }

  if (args.command === "python") {
    if (args.passthrough === null || args.passthrough.length === 0) {
      throw new Error("python needs args: node tools/font/bin/font-tool.mjs python -- <args...>");
    }
    const ffpython = requireBinary(
      resolveAll().ffpython,
      "ffpython",
      "Install FontForge (asks permission first): node tools/font/bin/font-tool.mjs install",
    );
    const result = spawnSync(ffpython, args.passthrough, { stdio: "inherit" });
    if (result.error) throw result.error;
    return exitStatus(result);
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
