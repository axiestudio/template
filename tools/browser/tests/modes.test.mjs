import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import {
  buildInstallPlan,
  buildLaunchArgs,
  buildLaunchEnv,
  resolveChrome,
  resolveEngine,
  resolveObscura,
} from "../lib/modes.mjs";

const always = () => true;
const never = () => false;

test("headed mode launches Chrome headed, never Obscura", () => {
  const args = buildLaunchArgs({
    mode: "headed",
    engine: null,
    session: "corbi-browser",
    chromePath: "C:\\Chrome\\chrome.exe",
    obscura: null,
    idleTimeout: "3m",
  });
  assert.ok(args.includes("--headed"));
  assert.ok(args.includes("--executable-path"));
  assert.ok(!args.includes("obscura"));
});

test("headless mode launches Obscura engine with its binary", () => {
  const args = buildLaunchArgs({
    mode: "headless",
    engine: null,
    session: "corbi-browser",
    chromePath: null,
    obscura: { kind: "binary", path: "/opt/obscura" },
    idleTimeout: "0",
  });
  assert.deepEqual(args, ["--engine", "obscura", "--executable-path", "/opt/obscura", "--session", "corbi-browser"]);
});

test("chrome headless: engine chrome without --headed, idle timeout on by default", () => {
  const args = buildLaunchArgs({
    mode: "headless",
    engine: "chrome",
    session: "corbi-browser",
    chromePath: "C:\\Chrome\\chrome.exe",
    obscura: null,
    idleTimeout: "3m",
  });
  assert.ok(args.includes("--engine") && args.includes("chrome"));
  assert.ok(args.includes("--executable-path"));
  assert.ok(!args.includes("--headed"));
  assert.ok(args.includes("--idle-timeout"));
  assert.equal(resolveEngine("headless", "chrome"), "chrome");
  assert.equal(resolveEngine("headless", null), "obscura");
  assert.equal(resolveEngine("headed", null), "chrome");
});

test("obscura + headed is impossible and says so", () => {
  assert.throws(
    () =>
      buildLaunchArgs({
        mode: "headed",
        engine: "obscura",
        session: "corbi-browser",
        chromePath: null,
        obscura: { kind: "binary", path: "/x/obscura" },
        idleTimeout: "3m",
      }),
    /headless-only/,
  );
  assert.throws(() => resolveEngine("headed", "obscura"), /headless-only/);
});

test("install plan: defaults agent-browser + obscura for this platform, chrome-testing explicit only", () => {
  const plan = buildInstallPlan({ platform: "win32", arch: "x64", browserDir: "C:\\proj\\tools\\browser", targets: ["agent-browser", "obscura"] });
  assert.deepEqual(plan.map((s) => s.id), ["agent-browser", "obscura"]);
  const obscura = plan.find((s) => s.id === "obscura");
  assert.match(obscura.url, /obscura-x86_64-windows\.zip$/);
  assert.match(obscura.destDir, /\.bin$/);
  const only = buildInstallPlan({ platform: "win32", arch: "x64", browserDir: "C:\\p", targets: ["chrome-testing"] });
  assert.equal(only[0].kind, "agent-browser-install");
});

test("headless mode attaches via CDP when Obscura is remote/Docker", () => {
  const args = buildLaunchArgs({
    mode: "headless",
    engine: null,
    session: "corbi-browser",
    chromePath: null,
    obscura: { kind: "cdp", url: "http://127.0.0.1:9222" },
    idleTimeout: "0",
  });
  assert.deepEqual(args, ["--cdp", "http://127.0.0.1:9222", "--session", "corbi-browser"]);
});

test("strict modes: missing engine is an error, never a silent fallback", () => {
  assert.throws(
    () =>
      buildLaunchArgs({
        mode: "headless",
        engine: null,
        session: "corbi-browser",
        chromePath: null,
        obscura: null,
        idleTimeout: "3m",
      }),
    /Missing required obscura/,
  );
  assert.throws(
    () =>
      buildLaunchArgs({
        mode: "headed",
        engine: null,
        session: "corbi-browser",
        chromePath: null,
        obscura: null,
        idleTimeout: "3m",
      }),
    /Missing required chromePath/,
  );
  assert.throws(
    () =>
      buildLaunchArgs({
        mode: "headless",
        engine: null,
        session: "corbi-browser",
        chromePath: null,
        obscura: { kind: "missing-explicit", path: "/nope/obscura" },
        idleTimeout: "3m",
      }),
    /does not exist/,
  );
});

test("Chrome resolution prefers CHROME_PATH, then standard Windows path", () => {
  const env = { CHROME_PATH: "D:\\tools\\chrome.exe", ProgramFiles: "C:\\Program Files" };
  assert.equal(resolveChrome(env, "win32", always, null).path, "D:\\tools\\chrome.exe");
  const std = resolveChrome({ ProgramFiles: "C:\\Program Files" }, "win32", always, null);
  assert.match(std.path, /chrome\.exe$/);
  assert.equal(resolveChrome({}, "win32", never, null), null);
});

test("Obscura resolution: CDP env beats binary; local .bin beats PATH", () => {
  const cdp = resolveObscura({ OBSCURA_CDP_URL: "http://127.0.0.1:9222" }, "linux", always, null, "");
  assert.equal(cdp.kind, "cdp");
  const local = resolveObscura({}, "linux", always, () => "/usr/bin/obscura", "/x/.bin");
  assert.equal(local.path, path.join("/x/.bin", "obscura"));
  const fromPath = resolveObscura({}, "linux", never, () => "/usr/bin/obscura", "");
  assert.equal(fromPath.path, "/usr/bin/obscura");
  assert.equal(resolveObscura({}, "linux", never, () => null, ""), null);
});

test("launch env: stealth only for binary Obscura; localhost gets private-network allowance", () => {
  const stealth = buildLaunchEnv({
    mode: "headless",
    engine: null,
    obscura: { kind: "binary", path: "/x" },
    stealth: true,
    url: "https://example.com",
    env: {},
  });
  assert.equal(stealth.AGENT_BROWSER_OBSCURA_STEALTH, "1");
  const local = buildLaunchEnv({
    mode: "headless",
    engine: null,
    obscura: { kind: "binary", path: "/x" },
    stealth: false,
    url: "http://localhost:3000/",
    env: {},
  });
  assert.equal(local.OBSCURA_ALLOW_PRIVATE_NETWORK, "1");
  const headed = buildLaunchEnv({ mode: "headed", engine: null, obscura: null, stealth: false, url: "http://localhost:3000/", env: {} });
  assert.equal(headed.OBSCURA_ALLOW_PRIVATE_NETWORK, undefined);
});

test("launch env: headless obscura strips proxy-bypass vars; chrome keeps them", () => {
  const dirty = { NO_PROXY: "localhost,127.0.0.1", AGENT_BROWSER_PROXY_BYPASS: "x", HTTPS_PROXY: "http://proxy:8080" };
  const clean = buildLaunchEnv({
    mode: "headless",
    engine: null,
    obscura: { kind: "binary", path: "/x" },
    stealth: false,
    url: "https://example.com",
    env: dirty,
  });
  assert.equal(clean.NO_PROXY, undefined);
  assert.equal(clean.AGENT_BROWSER_PROXY_BYPASS, undefined);
  assert.equal(clean.HTTPS_PROXY, "http://proxy:8080");
  const headed = buildLaunchEnv({ mode: "headed", engine: null, obscura: null, stealth: false, url: "https://example.com", env: dirty });
  assert.equal(headed.NO_PROXY, "localhost,127.0.0.1");
  const chromeHeadless = buildLaunchEnv({ mode: "headless", engine: "chrome", obscura: null, stealth: false, url: "https://example.com", env: dirty });
  assert.equal(chromeHeadless.NO_PROXY, "localhost,127.0.0.1");
});
