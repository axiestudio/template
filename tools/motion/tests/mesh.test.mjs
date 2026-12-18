import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  boxGeometry,
  buildModel,
  edgeStats,
  extrudeGeometry,
  gearPolygon,
  roundedRectPolygon,
  sphereGeometry,
  torusGeometry,
  validateMesh,
} from "../lib/mesh.mjs";
import { readObj, readStl, writeGlb, writeMeshJson, writeObj, writeStlBinary, meshFromJsonObject } from "../lib/formats.mjs";
import { renderDefaults, renderMesh } from "../lib/raster3d.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("box geometry is watertight with 12 triangles", () => {
  const geom = boxGeometry(2, 3, 4);
  assert.equal(geom.triangles.length, 12);
  const model = { name: "box", ops: [{ op: "box", w: 2, h: 3, d: 4, color: "#0070F3" }] };
  const mesh = buildModel(model, {});
  assert.deepEqual(mesh.bounds.size, [2, 3, 4]);
  assert.deepEqual(validateMesh(mesh), []);
  const stats = edgeStats(mesh);
  assert.equal(stats.boundary, 0);
  assert.equal(stats.nonManifold, 0);
});

test("sphere and torus are watertight and smooth", () => {
  const sphere = { name: "sphere", ops: [{ op: "sphere", radius: 1, segments: 16, rings: 8 }] };
  const sphereMesh = buildModel(sphere, {});
  assert.equal(edgeStats(sphereMesh).boundary, 0);
  const sphereStats = sphereGeometry(1, 16, 8);
  assert.equal(sphereStats.triangles.length, 16 * (8 - 1) * 2);
  const torusMesh = buildModel({ name: "torus", ops: [{ op: "torus", radius: 2, tube: 0.4, segments: 24, tubular: 10 }] }, {});
  const torusStats = edgeStats(torusMesh);
  assert.equal(torusStats.boundary, 0);
  assert.equal(torusStats.nonManifold, 0);
  const torusGeom = torusGeometry(2, 0.4, 24, 10);
  assert.equal(torusGeom.triangles.length, 24 * 10 * 2);
});

test("extrude triangulates rounded rectangles and gears", () => {
  const rounded = roundedRectPolygon(1, 0.5, 0.2, 4);
  const geom = extrudeGeometry(rounded, 0.8, true);
  assert.ok(geom.triangles.length > 20);
  const model = {
    name: "gear",
    ops: [{ op: "gear", teeth: 12, rOuter: 2, rRoot: 1.6, depth: 0.5, toothRatio: 0.5, smooth: false }],
  };
  const mesh = buildModel(model, {});
  assert.deepEqual(validateMesh(mesh), []);
  assert.equal(gearPolygon(12, 2, 1.6, 0.5).length, 48);
});

test("all six library models build, validate and convert", () => {
  const names = ["corbi-mark", "gear", "chess-pawn", "torus-knot", "vase", "rocket"];
  for (const name of names) {
    const model = JSON.parse(readFileSync(path.join(motionDir, "models", `${name}.json`), "utf8"));
    const mesh = buildModel(model, {});
    assert.deepEqual(validateMesh(mesh), [], name);
    assert.ok(mesh.triangles.length > 100, name);
    const obj = writeObj(mesh);
    const objMesh = readObj(obj, mesh.name);
    assert.equal(objMesh.triangles.length, mesh.triangles.length, `${name} obj triangles`);
    const stl = writeStlBinary(mesh);
    const stlMesh = readStl(stl, mesh.name);
    assert.equal(stlMesh.triangles.length, mesh.triangles.length, `${name} stl triangles`);
    const jsonMesh = meshFromJsonObject(JSON.parse(writeMeshJson(mesh, { kind: "test" })));
    assert.equal(jsonMesh.positions.length, mesh.positions.length, `${name} mesh json vertices`);
    const glb = writeGlb(mesh, { kind: "test" });
    assert.equal(glb.toString("ascii", 0, 4), "glTF");
    assert.equal(glb.readUInt32LE(4), 2);
    assert.equal(glb.readUInt32LE(8), glb.length);
  }
});

test("model parameters resolve and override", () => {
  const model = JSON.parse(readFileSync(path.join(motionDir, "models", "gear.json"), "utf8"));
  const base = buildModel(model, {});
  const denser = buildModel(model, { teeth: 24 });
  assert.ok(denser.triangles.length > base.triangles.length);
  const broken = { name: "broken", ops: [{ op: "box", w: "$missing", h: 1, d: 1 }] };
  assert.throws(() => buildModel(broken, {}), /Unknown model parameter/);
});

test("validateMesh rejects broken meshes", () => {
  const bad = {
    name: "bad",
    positions: [[0, 0, 0], [Number.NaN, 1, 0], [1, 0, 0]],
    triangles: [[0, 1, 2]],
  };
  const problems = validateMesh(bad);
  assert.ok(problems.some((message) => message.includes("non-finite")));
  const badIndex = { name: "bad-index", positions: [[0, 0, 0], [1, 0, 0], [0, 1, 0]], triangles: [[0, 1, 5]] };
  assert.ok(validateMesh(badIndex).some((message) => message.includes("out of range")));
});

test("software renderer produces deterministic non-blank frames", () => {
  const model = JSON.parse(readFileSync(path.join(motionDir, "models", "chess-pawn.json"), "utf8"));
  const mesh = buildModel(model, {});
  const defaults = renderDefaults();
  const settings = { ...defaults, width: 160, height: 120, ssaa: 1 };
  const first = renderMesh(mesh, settings);
  const second = renderMesh(mesh, settings);
  assert.equal(first.width, 160);
  assert.equal(first.height, 120);
  assert.deepEqual(Buffer.from(first.rgba), Buffer.from(second.rgba));
  let distinct = new Set();
  for (let i = 0; i < first.rgba.length; i += 4) distinct.add(`${first.rgba[i]},${first.rgba[i + 1]},${first.rgba[i + 2]}`);
  assert.ok(distinct.size > 40, `expected shaded pixels, got ${distinct.size} colors`);
});
