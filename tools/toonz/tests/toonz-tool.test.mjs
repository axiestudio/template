import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toonzDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tool = path.join(toonzDir, "bin", "toonz-tool.mjs");
const fixture = path.join(toonzDir, "fixtures", "corbi-demo.tnz");
const emptyEnv = { ...process.env, OPENTOONZ_BIN_DIR: mkdtempSync(path.join(tmpdir(), "corbi-toonz-empty-")) };

function run(args, env) {
  let chosenEnv = env;
  if (chosenEnv === undefined) chosenEnv = emptyEnv;
  return spawnSync(process.execPath, [tool, ...args], { encoding: "utf8", env: chosenEnv });
}

test("inspect parses the TNZ fixture scene into a structured report", () => {
  const result = run(["inspect", fixture, "--json"]);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.fps, 24);
  assert.equal(report.width, 1920);
  assert.equal(report.height, 1080);
  assert.equal(report.frameCount, 72);
  assert.equal(report.columns.length, 2);
  assert.equal(report.columns[0].name, "bg");
  assert.equal(report.levels.length, 2);
  assert.equal(report.levels[0].exists, true);
  assert.deepEqual(report.range, { from: 1, to: 72 });
  assert.deepEqual(report.missingLevels, []);
});

test("inspect fails on a non-TNZ file", () => {
  const result = run(["inspect", path.join(toonzDir, "README.md")]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /not a text TNZ scene XML/);
});

test("install without permission refuses with exit code 2", () => {
  const result = run(["install"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /asks the human before installing/);
  assert.match(result.stdout, /Install plan/);
});

test("check reports missing binaries and exits 1 when none are found", () => {
  const result = run(["check", "--strict"]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /tcomposer: not found/);
  assert.match(result.stdout, /node:/);
});

test("render without tcomposer fails loudly with the install hint", () => {
  const result = run(["render", fixture, "--out", path.join(toonzDir, "artifacts")]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /tcomposer not found/);
  assert.match(result.stderr, /install/);
});

test("run passthrough without args explains usage", () => {
  const result = run(["run"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /run needs args/);
});
