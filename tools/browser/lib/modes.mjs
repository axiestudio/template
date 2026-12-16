import path from "node:path";

export const DEFAULT_SESSION = "corbi-browser";
export const DEFAULT_IDLE_TIMEOUT = "3m";
export const CHROME_PATH_NAMES = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"];

function requireValue(value, label) {
  if (value === undefined) throw new Error(`Missing required ${label}`);
  if (value === null) throw new Error(`Missing required ${label}`);
  if (value === "") throw new Error(`Missing required ${label}`);
  return value;
}

export function resolveEngine(mode, engine) {
  requireValue(mode, "mode");
  if (mode !== "headless" && mode !== "headed") {
    throw new Error(`Unknown mode "${mode}" (expected headless|headed)`);
  }
  let resolved = engine;
  if (engine === null) {
    resolved = mode === "headed" ? "chrome" : "obscura";
  }
  if (resolved !== "chrome" && resolved !== "obscura") {
    throw new Error(`Unknown engine "${resolved}" (expected chrome|obscura)`);
  }
  if (resolved === "obscura" && mode === "headed") {
    throw new Error("Obscura is headless-only and cannot run headed. Use --mode headless --engine obscura, or --engine chrome for a headed window.");
  }
  return resolved;
}

export function findOnPath(name, env, platform, exists) {
  requireValue(name, "command name");
  requireValue(env, "env");
  requireValue(platform, "platform");
  requireValue(exists, "exists function");
  const exts = platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  let rawPath = "";
  if (env.PATH) rawPath = env.PATH;
  else if (env.Path) rawPath = env.Path;
  const dirs = rawPath.split(platform === "win32" ? ";" : ":").filter(Boolean);
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${name}${ext}`);
      if (exists(candidate)) return candidate;
    }
  }
  return null;
}

export function chromeCandidates(env, platform) {
  requireValue(env, "env");
  requireValue(platform, "platform");
  const list = [];
  const add = (p) => {
    if (p && !list.includes(p)) list.push(p);
  };
  add(env.CHROME_PATH);
  if (platform === "win32") {
    if (env.ProgramFiles) add(path.join(env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe"));
    if (env["ProgramFiles(x86)"]) add(path.join(env["ProgramFiles(x86)"], "Google", "Chrome", "Application", "chrome.exe"));
    if (env.LOCALAPPDATA) add(path.join(env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"));
  } else if (platform === "darwin") {
    add("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  }
  return list;
}

export function resolveChrome(env, platform, exists, which) {
  requireValue(env, "env");
  requireValue(platform, "platform");
  requireValue(exists, "exists function");
  for (const candidate of chromeCandidates(env, platform)) {
    if (exists(candidate)) {
      if (candidate === env.CHROME_PATH) return { path: candidate, source: "env CHROME_PATH" };
      return { path: candidate, source: "standard install path" };
    }
  }
  if (which !== null) {
    for (const name of CHROME_PATH_NAMES) {
      const found = which(name);
      if (found) return { path: found, source: `PATH (${name})` };
    }
    const chrome = which("chrome");
    if (chrome) return { path: chrome, source: "PATH (chrome)" };
  }
  return null;
}

export function resolveObscura(env, platform, exists, which, localBinDir) {
  requireValue(env, "env");
  requireValue(platform, "platform");
  requireValue(exists, "exists function");
  if (env.OBSCURA_CDP_URL) return { kind: "cdp", url: env.OBSCURA_CDP_URL, source: "env OBSCURA_CDP_URL" };
  let fromEnv = "";
  if (env.OBSCURA_PATH) fromEnv = env.OBSCURA_PATH;
  else if (env.OBSCURA_BIN) fromEnv = env.OBSCURA_BIN;
  if (fromEnv) {
    if (exists(fromEnv)) return { kind: "binary", path: fromEnv, source: "env OBSCURA_PATH/OBSCURA_BIN" };
    return { kind: "missing-explicit", path: fromEnv, source: "env OBSCURA_PATH/OBSCURA_BIN (not found)" };
  }
  if (localBinDir) {
    const names = platform === "win32" ? ["obscura.exe", "obscura"] : ["obscura"];
    for (const name of names) {
      const candidate = path.join(localBinDir, name);
      if (exists(candidate)) return { kind: "binary", path: candidate, source: "tools/browser/.bin" };
    }
  }
  if (which !== null) {
    const found = which("obscura");
    if (found) return { kind: "binary", path: found, source: "PATH (obscura)" };
  }
  return null;
}

export function resolveAgentBrowser(browserDir, exists, which) {
  requireValue(browserDir, "browserDir");
  requireValue(exists, "exists function");
  const script = path.join(browserDir, "node_modules", "agent-browser", "bin", "agent-browser.js");
  if (exists(script)) return { kind: "node-script", path: script, source: "tools/browser/node_modules" };
  if (which !== null) {
    const found = which("agent-browser");
    if (found) return { kind: "path", path: found, source: "PATH (agent-browser)" };
  }
  return null;
}

export function buildLaunchArgs(options) {
  requireValue(options, "launch options");
  const mode = requireValue(options.mode, "mode");
  const session = requireValue(options.session, "session");
  const idleTimeout = requireValue(options.idleTimeout, "idleTimeout");
  if (mode !== "headless" && mode !== "headed") {
    throw new Error(`Unknown mode "${mode}" (expected headless|headed)`);
  }
  const resolvedEngine = resolveEngine(mode, options.engine);
  const idle = [];
  if (idleTimeout !== "0") {
    idle.push("--idle-timeout", String(idleTimeout));
  }
  if (resolvedEngine === "chrome") {
    const chromePath = requireValue(options.chromePath, "chromePath for engine chrome");
    const args = ["--engine", "chrome", "--executable-path", chromePath];
    if (mode === "headed") args.push("--headed");
    args.push("--session", session);
    args.push(...idle);
    return args;
  }
  const obscura = options.obscura;
  requireValue(obscura, "obscura resolution for engine obscura");
  if (obscura.kind === "missing-explicit") throw new Error(`Obscura path from env does not exist: ${obscura.path}`);
  if (obscura.kind === "cdp") return ["--cdp", obscura.url, "--session", session, ...idle];
  if (obscura.kind === "binary") return ["--engine", "obscura", "--executable-path", obscura.path, "--session", session, ...idle];
  throw new Error(`Unknown Obscura resolution kind: ${obscura.kind}`);
}

const OBSCURA_ASSETS = {
  "win32:x64": "obscura-x86_64-windows.zip",
  "linux:x64": "obscura-x86_64-linux.tar.gz",
  "linux:arm64": "obscura-aarch64-linux.tar.gz",
  "darwin:arm64": "obscura-aarch64-macos.tar.gz",
  "darwin:x64": "obscura-x86_64-macos.tar.gz",
};

export function buildInstallPlan(options) {
  requireValue(options, "install options");
  const platform = requireValue(options.platform, "platform");
  const arch = requireValue(options.arch, "arch");
  const browserDir = requireValue(options.browserDir, "browserDir");
  const targets = requireValue(options.targets, "targets");
  const steps = [];
  if (targets.includes("agent-browser")) {
    steps.push({ id: "agent-browser", label: "agent-browser (npm, local to tools/browser)", kind: "npm-install", prefix: browserDir });
  }
  if (targets.includes("obscura")) {
    const asset = OBSCURA_ASSETS[`${platform}:${arch}`];
    if (asset) {
      steps.push({
        id: "obscura",
        label: `Obscura binary (${asset}) into tools/browser/.bin`,
        kind: "download-extract",
        url: `https://github.com/h4ckf0r0day/obscura/releases/latest/download/${asset}`,
        destDir: path.join(browserDir, ".bin"),
        asset,
      });
    } else {
      steps.push({ id: "obscura", label: "Obscura (no prebuilt asset for this platform/arch - see https://github.com/h4ckf0r0day/obscura/releases)", kind: "manual" });
    }
  }
  if (targets.includes("chrome-testing")) {
    steps.push({ id: "chrome-testing", label: "Chrome for Testing (agent-browser install download)", kind: "agent-browser-install" });
  }
  return steps;
}

export function buildLaunchEnv(options) {
  requireValue(options, "launch env options");
  const mode = requireValue(options.mode, "mode");
  const env = requireValue(options.env, "env");
  const obscura = options.obscura;
  const out = { ...env };
  const resolvedEngine = resolveEngine(mode, options.engine);
  if (resolvedEngine === "obscura") {
    delete out.NO_PROXY;
    delete out.no_proxy;
    delete out.AGENT_BROWSER_PROXY_BYPASS;
  }
  if (resolvedEngine === "obscura" && obscura !== null && obscura.kind === "binary" && options.stealth === true) {
    out.AGENT_BROWSER_OBSCURA_STEALTH = "1";
  }
  let host = "";
  try {
    host = new URL(options.url).hostname;
  } catch {
    host = "";
  }
  if (resolvedEngine === "obscura" && (host === "localhost" || host === "127.0.0.1" || host === "::1")) {
    if (out.OBSCURA_ALLOW_PRIVATE_NETWORK === undefined) out.OBSCURA_ALLOW_PRIVATE_NETWORK = "1";
  }
  return out;
}
