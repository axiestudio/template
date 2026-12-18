import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encodePng, parseHexColor } from "../lib/png.mjs";
import { encodeGif } from "../lib/gif.mjs";
import { ease, easingNames } from "../lib/easing.mjs";
import { buildAnimatedSvg, buildSpriteSheet, renderSceneFrame, sampleLayer } from "../lib/anim.mjs";
import { createCanvas, downsample, fillCircle, fillPolygon, roundedRectPoints } from "../lib/raster2d.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadScene(name) {
  return JSON.parse(readFileSync(path.join(motionDir, "scenes", `${name}.anim.json`), "utf8"));
}

test("parseHexColor handles 6 and 8 digit hex", () => {
  assert.deepEqual(parseHexColor("#0070F3"), [0, 112, 243, 255]);
  assert.deepEqual(parseHexColor("#11223344"), [17, 34, 51, 68]);
  assert.throws(() => parseHexColor("blue"), /hex/);
});

test("PNG encoder writes a valid RGBA png header and length", () => {
  const canvas = createCanvas(32, 16, "#07090D");
  fillCircle(canvas, 16, 8, 6, [0, 112, 243, 255], 1);
  const png = encodePng(canvas.width, canvas.height, canvas.rgba);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.toString("ascii", 12, 16), "IHDR");
  assert.equal(png.readUInt32BE(16), 32);
  assert.equal(png.readUInt32BE(20), 16);
  assert.equal(png[24], 8);
  assert.equal(png[25], 6);
  assert.equal(png.toString("ascii", png.length - 8, png.length - 4), "IEND");
});

test("GIF encoder writes a looping animated GIF89a", () => {
  const frames = [];
  for (let i = 0; i < 3; i++) {
    const canvas = createCanvas(48, 32, "#07090D");
    fillPolygon(canvas, roundedRectPoints(6 + i * 10, 8, 16, 16, 4, 3), [0, 112, 243, 255], 1);
    frames.push({ width: 48, height: 32, rgba: canvas.rgba });
  }
  const gif = encodeGif(frames, { delayCentiseconds: 4, loop: 0, maxColors: 32 });
  assert.equal(gif.toString("ascii", 0, 6), "GIF89a");
  assert.equal(gif.readUInt16LE(6), 48);
  assert.equal(gif.readUInt16LE(8), 32);
  const text = gif.toString("latin1");
  assert.ok(text.includes("NETSCAPE2.0"));
  assert.equal(gif[gif.length - 1], 0x3b);
  assert.equal(frames.length, 3);
});

test("easings have correct endpoints and spring overshoots", () => {
  for (const name of easingNames()) {
    assert.ok(Math.abs(ease(name, 0)) < 1e-9, `${name} at 0`);
    const tolerance = name === "spring" ? 0.01 : 1e-6;
    assert.ok(Math.abs(ease(name, 1) - 1) < tolerance, `${name} at 1`);
  }
  const samples = [];
  for (let i = 0; i <= 20; i++) samples.push(ease("spring", i / 20));
  assert.ok(Math.max(...samples) > 1.02, "spring overshoots past 1");
  assert.ok(Math.abs(samples[samples.length - 1] - 1) < 0.05, "spring settles near 1");
  assert.ok(ease("bounceOut", 0.75) > 0.8);
});

test("sampleLayer carries properties and applies easing", () => {
  const layer = {
    type: "circle",
    r: 10,
    keyframes: [
      { t: 0, x: 0, y: 0, opacity: 0 },
      { t: 1, x: 100, opacity: 1, ease: "linear" },
    ],
  };
  assert.equal(sampleLayer(layer, 0.5).x, 50);
  assert.equal(sampleLayer(layer, 0.5).opacity, 0.5);
  assert.equal(sampleLayer(layer, 0.5).sy, 1);
  assert.equal(sampleLayer(layer, 5).x, 100);
  assert.equal(sampleLayer(layer, -1).x, 0);
});

test("animated SVG is SMIL-valid for every scene", () => {
  for (const name of ["logo-reveal", "bounce-balls", "orbits", "easing", "wave"]) {
    const scene = loadScene(name);
    const svg = buildAnimatedSvg(scene);
    assert.ok(svg.startsWith("<?xml"), name);
    assert.ok(svg.includes(`viewBox="0 0 ${scene.width} ${scene.height}"`), name);
    assert.ok(svg.includes("<animateTransform"), name);
    assert.ok(svg.includes('repeatCount="indefinite"'), name);
    assert.ok(!svg.includes("NaN"), name);
    assert.ok(!svg.includes("undefined"), name);
    const frame = renderSceneFrame(scene, scene.duration / 2, 1);
    assert.equal(frame.width, scene.width);
    assert.equal(frame.height, scene.height);
  }
});

test("sprite sheet tiles keep the scene background and frame count", () => {
  const scene = loadScene("easing");
  const sheet = buildSpriteSheet(scene, 1);
  assert.equal(sheet.descriptor.frameCount, Math.round(scene.duration * scene.fps));
  assert.equal(sheet.descriptor.cols, 8);
  assert.equal(sheet.image.width, 8 * scene.width);
  assert.equal(sheet.descriptor.frames.length, sheet.descriptor.frameCount);
  const lastPixelOffset = (sheet.image.height * sheet.image.width - 1) * 4;
  assert.notDeepEqual([...sheet.image.rgba.subarray(lastPixelOffset, lastPixelOffset + 3)], [0, 0, 0]);
});

test("downsample halves dimensions and averages", () => {
  const canvas = createCanvas(4, 4, "#202020");
  fillPolygon(canvas, [[0, 0], [4, 0], [4, 4], [0, 4]], [255, 255, 255, 255], 0.5);
  const small = downsample(canvas, 2);
  assert.equal(small.width, 2);
  assert.equal(small.height, 2);
  assert.ok(small.rgba[0] > 100 && small.rgba[0] < 200);
});
