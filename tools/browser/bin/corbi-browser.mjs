

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { createInterface } from "node:readline/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_SESSION,
  DEFAULT_IDLE_TIMEOUT,
  findOnPath,
  resolveAgentBrowser,
  resolveChrome,
  resolveObscura,
  buildLaunchArgs,
  buildLaunchEnv,
  buildInstallPlan,
} from "../lib/modes.mjs";

const browserDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localBinDir = path.join(browserDir, ".bin");
const artifactsDir = path.join(browserDir, "artifacts");

const HELP = `Usage: node tools/browser/bin/corbi-browser.mjs <command> [options]

Engine x mode matrix (strict — no silent substitution):
  --engine obscura --mode headless   Obscura headless (default when headless)
  --engine chrome  --mode headless   Chrome headless
  --engine chrome  --mode headed     Chrome window (default when headed)
  --engine obscura --mode headed     impossible (Obscura is headless-only)

Commands:
  check                     Doctor: agent-browser / Obscura / Chrome + matrix plan
  install                   Install missing pieces — ASKS PERMISSION first
                            (--agent-browser | --obscura | --chrome-testing | --all;
                             TTY prompt, or --yes to assert the user agreed)
  snapshot <url>            Open URL, print accessibility snapshot, close
  text <url>                Open URL, print rendered page text (read), close
  outline <url>             Open URL, print heading outline (read --outline), close
  screenshot <url>          Open URL, save screenshot (--out path, --full)
  pdf <url>                 Open URL, save PDF (--out path)
  close                     Close the named session
  cleanup                   Close ALL agent-browser sessions (stale-Chrome sweep)
  run -- <args...>          Passthrough to agent-browser (mode launch flags
                            are prepended when the first arg opens a page)

Options:
  --mode headless|headed    Default engine: headless -> obscura, headed -> chrome
  --engine chrome|obscura   Explicit engine (see matrix)
  --session <name>          agent-browser session (default: corbi-browser — keep ONE canonical session)
  --idle-timeout <time>     Daemon idle shutdown on launch (default: ${DEFAULT_IDLE_TIMEOUT}; 0 disables)
  --out <path>              Output file (screenshot/pdf; default: artifacts/)
  --full                    Full-page screenshot
  --width <n> --height <n>  Viewport size
  --stealth                 Obscura stealth fingerprint (headless binary mode)
  --chrome-path <path>      Override Chrome detection (or env CHROME_PATH)
  --obscura-path <path>     Override Obscura binary (or env OBSCURA_PATH)
  --cdp-url <url>           Attach to a running Obscura CDP server (or env OBSCURA_CDP_URL)
  --close-after             Close the session when done (default: leave open and REUSE it)
  --keep-open               (default behaviour; accepted for compatibility)
  --dry-run                 Print planned agent-browser commands, run nothing
  --strict                  (check) exit 1 if any matrix combo is unavailable
  --yes                     (install) assert the user gave permission
  --help
`;

function parseArgs(argv) {
  const args = {
    command: null,
    url: null,
    mode: "headless",
    engine: null,
    idleTimeout: DEFAULT_IDLE_TIMEOUT,
    yes: false,
    installTargets: [],
    session: DEFAULT_SESSION,
    out: null,
    full: false,
    width: null,
    height: null,
    stealth: false,
    chromePath: null,
    obscuraPath: null,
    cdpUrl: null,
    keepOpen: false,
    closeAfter: false,
    dryRun: false,
    strict: false,
    help: false,
    passthrough: null,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      args.passthrough = argv.slice(i + 1);
      break;
    }
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--mode") args.mode = argv[++i];
    else if (a.startsWith("--mode=")) args.mode = a.slice(7);
    else if (a === "--engine") args.engine = argv[++i];
    else if (a.startsWith("--engine=")) args.engine = a.slice(9);
    else if (a === "--idle-timeout") args.idleTimeout = argv[++i];
    else if (a.startsWith("--idle-timeout=")) args.idleTimeout = a.slice(15);
    else if (a === "--yes") args.yes = true;
    else if (a === "--agent-browser") args.installTargets.push("agent-browser");
    else if (a === "--obscura") args.installTargets.push("obscura");
    else if (a === "--chrome-testing") args.installTargets.push("chrome-testing");
    else if (a === "--all") args.installTargets.push("agent-browser", "obscura", "chrome-testing");
    else if (a === "--session") args.session = argv[++i];
    else if (a.startsWith("--session=")) args.session = a.slice(10);
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice(6);
    else if (a === "--width") args.width = Number(argv[++i]);
    else if (a === "--height") args.height = Number(argv[++i]);
    else if (a === "--chrome-path") args.chromePath = argv[++i];
    else if (a === "--obscura-path") args.obscuraPath = argv[++i];
    else if (a === "--cdp-url") args.cdpUrl = argv[++i];
    else if (a === "--full") args.full = true;
    else if (a === "--stealth") args.stealth = true;
    else if (a === "--keep-open") args.keepOpen = true;
    else if (a === "--close-after") args.closeAfter = true;
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--strict") args.strict = true;
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else rest.push(a);
  }
  [args.command, args.url] = rest;
  if (args.mode !== "headless" && args.mode !== "headed") throw new Error(`--mode must be headless|headed, got "${args.mode}"`);
  if (args.width !== null && !(args.width > 0)) throw new Error("--width must be a positive number");
  if (args.height !== null && !(args.height > 0)) throw new Error("--height must be a positive number");
  return args;
}

function which(name) {
  return findOnPath(name, process.env, process.platform, existsSync);
}

function exitStatus(result) {
  if (result.status === null) return 1;
  return result.status;
}

function resolveAll(args) {
  const env = { ...process.env };
  if (args.chromePath) env.CHROME_PATH = args.chromePath;
  if (args.obscuraPath) env.OBSCURA_PATH = args.obscuraPath;
  if (args.cdpUrl) env.OBSCURA_CDP_URL = args.cdpUrl;
  return {
    agentBrowser: resolveAgentBrowser(browserDir, existsSync, which),
    chrome: resolveChrome(env, process.platform, existsSync, which),
    obscura: resolveObscura(env, process.platform, existsSync, which, localBinDir),
  };
}


function runAgentBrowser(resolved, argv, options) {
  if (!resolved) throw new Error("agent-browser not found. Install with: npm --prefix tools/browser install");
  if (options === undefined) throw new Error("runAgentBrowser requires options {env, capture}");
  const env = options.env;
  const capture = options.capture;
  const base = resolved.kind === "node-script" ? [process.execPath, resolved.path] : [resolved.path];
  const useShell = resolved.kind !== "node-script" && /\.(cmd|bat)$/i.test(resolved.path);
  const result = spawnSync(base[0], [...base.slice(1), ...argv], {
    encoding: capture ? "utf8" : undefined,
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
    shell: useShell,
    env,
  });
  if (result.error) throw result.error;
  return result;
}

function versionOf(command, args) {
  let out = "";
  try {
    const r = spawnSync(command, args, { encoding: "utf8", timeout: 15000 });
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

function countChromeProcesses() {
  let result = null;
  try {
    if (process.platform === "win32") {
      const r = spawnSync("tasklist", ["/FI", "IMAGENAME eq chrome.exe", "/NH"], { encoding: "utf8", timeout: 10000 });
      let text = "";
      if (r.stdout) text = String(r.stdout);
      result = text.split(/\r?\n/).filter((l) => /chrome\.exe/i.test(l)).length;
    } else {
      const r = spawnSync("pgrep", ["-c", "chrome"], { encoding: "utf8", timeout: 10000 });
      let text = "";
      if (r.stdout) text = String(r.stdout);
      const n = Number(text.trim());
      if (Number.isFinite(n)) result = n;
    }
  } catch {
    result = null;
  }
  return result;
}

async function cdpReachable(url) {
  let reachable = false;
  try {
    const res = await fetch(new URL("/json/version", url), { signal: AbortSignal.timeout(3000) });
    reachable = res.ok;
  } catch {
    reachable = false;
  }
  return reachable;
}

async function doctor(args) {
  const { agentBrowser, chrome, obscura } = resolveAll(args);
  const lines = [];
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);
  const warn = (label, detail) => lines.push(`! ${label}: ${detail}`);

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  (nodeMajor >= 20 ? ok : bad)("node", `${process.version} (need >=20)`);
  let usable = nodeMajor >= 20;

  if (agentBrowser) {
    const v = agentBrowser.kind === "node-script"
      ? versionOf(process.execPath, [agentBrowser.path, "--version"])
      : versionOf(agentBrowser.path, ["--version"]);
    ok("agent-browser", `${agentBrowser.path} (${agentBrowser.source})${v ? ` — ${v}` : ""}`);
  } else {
    bad("agent-browser", "not found — install: npm --prefix tools/browser install");
    usable = false;
  }

  
  let headlessOk = false;
  if (obscura?.kind === "binary") {
    const v = versionOf(obscura.path, ["--version"]);
    ok("headless (Obscura)", `${obscura.path} (${obscura.source})${v ? ` — ${v}` : ""}`);
    headlessOk = true;
  } else if (obscura?.kind === "cdp") {
    const reachable = await cdpReachable(obscura.url);
    (reachable ? ok : warn)("headless (Obscura CDP)", `${obscura.url} (${obscura.source}) — /json/version ${reachable ? "reachable" : "NOT reachable (is the server up?)"}`);
    headlessOk = reachable;
  } else if (obscura?.kind === "missing-explicit") {
    bad("headless (Obscura)", `env path does not exist: ${obscura.path}`);
  } else {
    bad("headless (Obscura)", "no binary found — download from https://github.com/h4ckf0r0day/obscura/releases (Windows: obscura-x86_64-windows.zip), extract obscura.exe into tools/browser/.bin/ or onto PATH; or run the Docker image and set OBSCURA_CDP_URL=http://127.0.0.1:9222");
  }

  
  let headedOk = false;
  if (chrome) {
    const v = versionOf(chrome.path, ["--version"]);
    ok("headed (Chrome)", `${chrome.path} (${chrome.source})${v ? ` — ${v}` : ""}`);
    headedOk = true;
  } else {
    bad("headed (Chrome)", "not found — install Google Chrome or set CHROME_PATH=/path/to/chrome");
  }

  lines.push("");
  lines.push("engine x mode matrix:");
  lines.push(`  obscura + headless -> ${headlessOk ? "READY" : "UNAVAILABLE"}`);
  lines.push(`  chrome  + headless -> ${headedOk ? "READY" : "UNAVAILABLE"}`);
  lines.push(`  chrome  + headed   -> ${headedOk ? "READY" : "UNAVAILABLE"}`);
  lines.push("  obscura + headed   -> IMPOSSIBLE (Obscura is headless-only)");
  const chromeCount = countChromeProcesses();
  if (chromeCount !== null) {
    warn("chrome processes", `${chromeCount} running (info only — includes your own Chrome windows). If agent-browser instances are piling up: \`cleanup\``);
  }
  console.log(lines.join("\n"));

  if (args.strict && !(agentBrowser && headlessOk && headedOk)) {
    console.error("\n--strict: at least one required piece is unavailable (see above).");
    usable = false;
  }
  return usable ? 0 : 1;
}

async function confirmInstall(plan, args) {
  if (args.yes) return true;
  if (!process.stdin.isTTY) {
    console.error("\nNothing was installed. This tool asks permission before installing:");
    console.error("ask the user, then re-run with --yes (asserting they agreed), or run interactively to confirm at the prompt.");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question("Install the items above? Type y to continue: ");
    return ["y", "yes"].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

async function executeInstallPlan(plan, args) {
  for (const step of plan) {
    console.log(`\n— ${step.label}`);
    if (step.kind === "manual") {
      console.log("  (manual step — nothing downloaded)");
      continue;
    }
    if (step.kind === "npm-install") {
      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
      const r = spawnSync(npmCmd, ["install", "--prefix", step.prefix], { stdio: "inherit", shell: process.platform === "win32" });
      if (r.status !== 0) return exitStatus(r);
      continue;
    }
    if (step.kind === "download-extract") {
      mkdirSync(step.destDir, { recursive: true });
      const tmp = path.join(tmpdir(), step.asset);
      const res = await fetch(step.url);
      if (!res.ok) {
        console.error(`Download failed: ${res.status} ${step.url}`);
        return 1;
      }
      writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
      const r = spawnSync("tar", ["-xf", tmp, "-C", step.destDir], { stdio: "inherit" });
      if (r.status !== 0) {
        console.error(`Extraction failed. Download manually from ${step.url} into ${step.destDir}`);
        return exitStatus(r);
      }
      if (process.platform !== "win32") {
        let chmodOk = true;
        try { chmodSync(path.join(step.destDir, "obscura"), 0o755); } catch { chmodOk = false; }
        if (!chmodOk) console.error(`Warning: could not chmod ${path.join(step.destDir, "obscura")}`);
      }
      continue;
    }
    if (step.kind === "agent-browser-install") {
      const resolved = resolveAll(args).agentBrowser;
      if (!resolved) {
        console.error("agent-browser still not found — install it first (--agent-browser), then re-run.");
        return 1;
      }
      const r = runAgentBrowser(resolved, ["install"], { env: process.env, capture: false });
      if (r.status !== 0) return exitStatus(r);
      continue;
    }
  }
  return 0;
}

function defaultOut(args, ext) {
  if (args.out) return path.resolve(args.out);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  let host = "page";
  try {
    const parsed = new URL(args.url).hostname.replace(/[^a-z0-9.-]+/gi, "_");
    if (parsed) host = parsed;
  } catch {
    host = "page";
  }
  return path.join(artifactsDir, `${stamp}-${host}.${ext}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.command) {
    console.log(HELP);
    return args.help ? 0 : 2;
  }

  if (args.command === "check") return doctor(args);

  if (args.command === "install") {
    const targets = [...new Set(args.installTargets.length ? args.installTargets : ["agent-browser", "obscura"])];
    const plan = buildInstallPlan({ browserDir, targets });
    console.log("Install plan (nothing runs until you confirm):");
    plan.forEach((s, i) => console.log(` ${i + 1}. ${s.label}`));
    if (!(await confirmInstall(plan, args))) {
      console.error("Not installing — ask the user first, then re-run with --yes or confirm at the prompt.");
      return 2;
    }
    const code = await executeInstallPlan(plan, args);
    if (code === 0) {
      console.log("\nInstalled. Re-running check:");
      return doctor({ ...args, strict: false });
    }
    return code;
  }

  const resolved = resolveAll(args);
  const { agentBrowser, chrome, obscura } = resolved;
  if (!agentBrowser) {
    console.error("agent-browser not found. Install it (asks permission first): node tools/browser/bin/corbi-browser.mjs install --yes");
    return 1;
  }

  if (args.command === "cleanup") {
    if (args.dryRun) {
      console.log("agent-browser close --all");
      return 0;
    }
    const r = runAgentBrowser(agentBrowser, ["close", "--all"], { env: process.env, capture: false });
    const after = countChromeProcesses();
    if (after !== null) console.error(`chrome processes remaining (includes your own Chrome): ${after}`);
    if (r.status === null) return 1;
    return r.status;
  }

  const sessionArgs = ["--session", args.session];
  let launchArgs = null;
  let launchFailed = false;
  let chromePath = null;
  if (chrome) chromePath = chrome.path;
  try {
    launchArgs = buildLaunchArgs({ mode: args.mode, engine: args.engine, session: args.session, chromePath, obscura, idleTimeout: args.idleTimeout });
  } catch (err) {
    launchFailed = true;
    console.error(err.message);
  }
  if (launchFailed) return 1;
  let urlText = "";
  if (args.url) urlText = args.url;
  const env = buildLaunchEnv({ mode: args.mode, engine: args.engine, obscura, stealth: args.stealth, url: urlText, env: process.env });
  const isOneShot = ["snapshot", "text", "outline", "screenshot", "pdf"].includes(args.command);

  
  const sequences = [];
  let firstPassthrough = "";
  if (args.passthrough) {
    const first = args.passthrough[0];
    if (first) firstPassthrough = first;
  }
  const openOpensPage = ["open", "goto", "navigate"].includes(firstPassthrough);

  if (args.command === "run") {
    if (!args.passthrough?.length) {
      console.error("run needs agent-browser args after --, e.g.: run -- snapshot");
      return 2;
    }
    sequences.push(openOpensPage ? [...launchArgs, ...args.passthrough] : [...sessionArgs, ...args.passthrough]);
  } else if (args.command === "close") {
    sequences.push([...sessionArgs, "close"]);
  } else if (["snapshot", "text", "outline", "screenshot", "pdf"].includes(args.command)) {
    if (!args.url) {
      console.error(`${args.command} needs a URL, e.g.: ${args.command} https://example.com`);
      return 2;
    }
    sequences.push([...launchArgs, "open", args.url]);
    if (args.width && args.height) sequences.push([...sessionArgs, "set", "viewport", String(args.width), String(args.height)]);
    else if (args.width || args.height) {
      let vw = 1280;
      let vh = 800;
      if (args.width) vw = args.width;
      if (args.height) vh = args.height;
      sequences.push([...sessionArgs, "set", "viewport", String(vw), String(vh)]);
    }
    if (args.command === "snapshot") sequences.push([...sessionArgs, "snapshot"]);
    else if (args.command === "text") sequences.push([...sessionArgs, "read"]);
    else if (args.command === "outline") sequences.push([...sessionArgs, "read", "--outline"]);
    else if (args.command === "screenshot") {
      const out = defaultOut(args, "png");
      args._resolvedOut = out;
      sequences.push([...sessionArgs, "screenshot", out, ...(args.full ? ["--full"] : [])]);
    } else if (args.command === "pdf") {
      const out = defaultOut(args, "pdf");
      args._resolvedOut = out;
      sequences.push([...sessionArgs, "pdf", out]);
    }
  } else {
    console.error(`Unknown command "${args.command}" (see --help)`);
    return 2;
  }

  const quote = (argv) => argv.map((a) => (/[\s"]/.test(a) ? JSON.stringify(a) : a)).join(" ");
  if (args.dryRun) {
    for (const argv of sequences) console.log(`agent-browser ${quote(argv)}`);
    if (args.mode === "headless" && obscura?.kind === "binary" && args.stealth) {
      console.log("# env: AGENT_BROWSER_OBSCURA_STEALTH=1");
    }
    return 0;
  }

  if (args._resolvedOut) mkdirSync(path.dirname(args._resolvedOut), { recursive: true });

  
  
  
  

  let exitCode = 0;
  for (const argv of sequences) {
    const r = runAgentBrowser(agentBrowser, argv, { env, capture: false });
    if (r.status !== 0) {
      exitCode = exitStatus(r);
      break;
    }
  }

  if (isOneShot && args.closeAfter) {
    let closed = true;
    try {
      runAgentBrowser(agentBrowser, [...sessionArgs, "close"], { env, capture: false });
    } catch {
      closed = false;
    }
    if (!closed) console.error("Warning: could not close session after command.");
  } else if (isOneShot && exitCode === 0) {
    console.error(`Session "${args.session}" stays open for reuse (idle timeout ${args.idleTimeout}; \`cleanup\` closes it now).`);
  }
  return exitCode;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    if (err.stack) console.error(err.stack);
    else console.error(err.message);
    process.exit(1);
  },
);
