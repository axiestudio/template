import { ease } from "./easing.mjs";
import { parseHexColor } from "./png.mjs";
import { circlePoints, createCanvas, downsample, fillPolygon, roundedRectPoints, strokePolyline } from "./raster2d.mjs";
import { valueOr } from "./values.mjs";

const PROP_DEFAULTS = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, opacity: 1 };
const PROP_NAMES = ["x", "y", "rot", "sx", "sy", "opacity"];

function layerTrack(layer) {
  const keys = layer.keyframes.slice().sort((a, b) => a.t - b.t);
  const resolved = [];
  let carry = { ...PROP_DEFAULTS };
  for (const key of keys) {
    const value = { t: key.t };
    for (const name of PROP_NAMES) {
      if (key[name] !== undefined) carry = { ...carry, [name]: key[name] };
      value[name] = carry[name];
    }
    if (key.ease !== undefined) value.ease = key.ease;
    if (key.easeParams !== undefined) value.easeParams = key.easeParams;
    resolved.push(value);
  }
  return resolved;
}

export function sampleLayer(layer, time) {
  const track = layerTrack(layer);
  if (track.length === 0) return { ...PROP_DEFAULTS };
  if (time <= track[0].t) return { ...track[0] };
  const last = track[track.length - 1];
  if (time >= last.t) return { ...last };
  let i = 0;
  while (i < track.length - 2 && time > track[i + 1].t) i++;
  const a = track[i];
  const b = track[i + 1];
  const span = b.t - a.t;
  const u = span <= 0 ? 1 : (time - a.t) / span;
  let easingName = "linear";
  if (b.ease !== undefined) easingName = b.ease;
  const eased = ease(easingName, u, b.easeParams);
  const out = { t: time };
  for (const name of PROP_NAMES) out[name] = a[name] + (b[name] - a[name]) * eased;
  return out;
}

export function sceneFrames(scene) {
  const frames = Math.max(2, Math.round(scene.duration * scene.fps));
  return frames;
}

export function transform2d(point, state, scale) {
  const px = point[0] * state.sx * scale;
  const py = point[1] * state.sy * scale;
  const rad = (state.rot * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [state.x * scale + px * c - py * s, state.y * scale + px * s + py * c];
}

function layerPolygon(layer, state, scale) {
  if (layer.type === "circle") {
    const points = circlePoints(0, 0, layer.r, 64);
    return points.map((p) => transform2d(p, state, scale));
  }
  if (layer.type === "rect") {
    const points = roundedRectPoints(-layer.w / 2, -layer.h / 2, layer.w, layer.h, layer.rx, 6);
    return points.map((p) => transform2d(p, state, scale));
  }
  if (layer.type === "polygon" || layer.type === "polyline") {
    return layer.points.map((p) => transform2d([p[0], p[1]], state, scale));
  }
  throw new Error(`Unknown layer type: ${layer.type}`);
}

export function renderSceneFrame(scene, time, scale) {
  const W = scene.width * scale;
  const H = scene.height * scale;
  const canvas = createCanvas(W, H, scene.background);
  for (const layer of scene.layers) {
    const state = sampleLayer(layer, time);
    if (state.opacity <= 0.001) continue;
    const alpha = Math.min(1, Math.max(0, state.opacity));
    const points = layerPolygon(layer, state, scale);
    const isStrokeOnly = layer.type === "polyline" && layer.closed !== true;
    if (layer.fill !== undefined && !isStrokeOnly) {
      const color = parseHexColor(layer.fill);
      const shaded = [color[0], color[1], color[2], Math.round(color[3] * alpha)];
      fillPolygon(canvas, points, shaded, 1);
    }
    if (layer.stroke !== undefined) {
      const color = parseHexColor(layer.stroke);
      const shaded = [color[0], color[1], color[2], Math.round(color[3] * alpha)];
      const width = valueOr(layer.strokeWidth, 1) * scale;
      let closedShape = layer.type !== "polyline";
      if (layer.closed === true) closedShape = true;
      strokePolyline(canvas, points, width, shaded, closedShape);
    }
  }
  if (scale === 1) return { width: W, height: H, rgba: canvas.rgba };
  return downsample(canvas, scale);
}

function fmt(value) {
  return (Math.round(value * 100) / 100).toString();
}

function keyTimes(count) {
  const list = [];
  for (let i = 0; i < count; i++) list.push(fmt(i / (count - 1)));
  return list.join(";");
}

function samplesFor(scene, stateFn) {
  const count = Math.max(2, sceneFrames(scene));
  const values = [];
  for (let i = 0; i < count; i++) {
    const time = (i / (count - 1)) * scene.duration;
    values.push(stateFn(time));
  }
  return { times: keyTimes(count), values };
}

function shapeMarkup(layer) {
  const fill = valueOr(layer.fill, "none");
  let strokeAttrs = "";
  if (layer.stroke !== undefined) {
    strokeAttrs = ` stroke="${layer.stroke}" stroke-width="${valueOr(layer.strokeWidth, 1)}" stroke-linejoin="round" stroke-linecap="round"`;
  }
  if (layer.type === "circle") return `<circle r="${layer.r}" fill="${fill}"${strokeAttrs}/>`;
  if (layer.type === "rect") {
    const rx = valueOr(layer.rx, 0);
    return `<rect x="${-layer.w / 2}" y="${-layer.h / 2}" width="${layer.w}" height="${layer.h}" rx="${rx}" fill="${fill}"${strokeAttrs}/>`;
  }
  if (layer.type === "polygon") {
    const pts = layer.points.map((p) => `${fmt(p[0])},${fmt(p[1])}`).join(" ");
    return `<polygon points="${pts}" fill="${fill}"${strokeAttrs}/>`;
  }
  if (layer.type === "polyline") {
    const pts = layer.points.map((p) => `${fmt(p[0])},${fmt(p[1])}`).join(" ");
    const closed = layer.closed === true ? "polygon" : "polyline";
    const fillValue = closed === "polygon" ? fill : "none";
    return `<${closed} points="${pts}" fill="${fillValue}"${strokeAttrs}/>`;
  }
  throw new Error(`Unknown layer type: ${layer.type}`);
}

export function buildAnimatedSvg(scene) {
  const titleId = `${scene.name}-title`;
  const lines = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.width} ${scene.height}" width="${scene.width}" height="${scene.height}" role="img" aria-labelledby="${titleId}">`);
  lines.push(` <title id="${titleId}">${valueOr(scene.title, scene.name)}</title>`);
  lines.push(` <rect width="${scene.width}" height="${scene.height}" fill="${scene.background}"/>`);
  const dur = `${fmt(scene.duration)}s`;
  for (const layer of scene.layers) {
    const translate = samplesFor(scene, (time) => {
      const s = sampleLayer(layer, time);
      return `${fmt(s.x)} ${fmt(s.y)}`;
    });
    const rotate = samplesFor(scene, (time) => fmt(sampleLayer(layer, time).rot));
    const scale = samplesFor(scene, (time) => {
      const s = sampleLayer(layer, time);
      return `${fmt(s.sx)} ${fmt(s.sy)}`;
    });
    const opacity = samplesFor(scene, (time) => fmt(sampleLayer(layer, time).opacity));
    const initial = sampleLayer(layer, 0);
    lines.push(` <g transform="translate(${fmt(initial.x)} ${fmt(initial.y)})">`);
    lines.push(`  <animateTransform attributeName="transform" type="translate" dur="${dur}" repeatCount="indefinite" calcMode="linear" keyTimes="${translate.times}" values="${translate.values.join(";")}"/>`);
    lines.push(`  <g transform="rotate(${fmt(initial.rot)})">`);
    lines.push(`   <animateTransform attributeName="transform" type="rotate" dur="${dur}" repeatCount="indefinite" calcMode="linear" keyTimes="${rotate.times}" values="${rotate.values.join(";")}"/>`);
    lines.push(`   <g transform="scale(${fmt(initial.sx)} ${fmt(initial.sy)})">`);
    lines.push(`    <animateTransform attributeName="transform" type="scale" dur="${dur}" repeatCount="indefinite" calcMode="linear" keyTimes="${scale.times}" values="${scale.values.join(";")}"/>`);
    lines.push(`    <g opacity="${fmt(initial.opacity)}">`);
    lines.push(`     <animate attributeName="opacity" dur="${dur}" repeatCount="indefinite" calcMode="linear" keyTimes="${opacity.times}" values="${opacity.values.join(";")}"/>`);
    lines.push(`     ${shapeMarkup(layer)}`);
    lines.push(`    </g>`);
    lines.push(`   </g>`);
    lines.push(`  </g>`);
    lines.push(` </g>`);
  }
  lines.push(`</svg>`);
  return `${lines.join("\n")}\n`;
}

export function buildSceneFrames(scene, supersample) {
  const frames = sceneFrames(scene);
  const list = [];
  for (let i = 0; i < frames; i++) {
    const time = (i / frames) * scene.duration;
    const frame = renderSceneFrame(scene, time, supersample);
    list.push({ width: frame.width, height: frame.height, rgba: frame.rgba });
  }
  return list;
}

export function buildSpriteSheet(scene, supersample) {
  const frames = buildSceneFrames(scene, supersample);
  const cols = Math.min(8, frames.length);
  const rows = Math.ceil(frames.length / cols);
  const fw = frames[0].width;
  const fh = frames[0].height;
  const rgba = new Uint8Array(cols * fw * rows * fh * 4);
  const bg = parseHexColor(scene.background);
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = bg[0];
    rgba[i + 1] = bg[1];
    rgba[i + 2] = bg[2];
    rgba[i + 3] = 255;
  }
  for (let i = 0; i < frames.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    for (let y = 0; y < fh; y++) {
      const src = y * fw * 4;
      const dst = ((row * fh + y) * cols * fw + col * fw) * 4;
      rgba.set(frames[i].rgba.subarray(src, src + fw * 4), dst);
    }
  }
  const descriptor = {
    name: scene.name,
    width: scene.width,
    height: scene.height,
    fps: scene.fps,
    frameWidth: fw,
    frameHeight: fh,
    cols,
    rows,
    frameCount: frames.length,
    frames: frames.map((frame, index) => ({ index, time: Math.round((index / frames.length) * scene.duration * 1000) / 1000 })),
  };
  return { image: { width: cols * fw, height: rows * fh, rgba }, descriptor, frames };
}

export function sceneFromBodyFrames(spec) {
  const layers = [];
  for (const group of spec.groups) {
    const layer = { type: group.type, fill: group.fill, keyframes: [] };
    if (group.type === "circle") layer.r = group.r;
    if (group.type === "rect") {
      layer.w = group.w;
      layer.h = group.h;
      layer.rx = group.rx;
    }
    if (group.type === "polygon" || group.type === "polyline") layer.points = group.points;
    if (group.stroke !== undefined) layer.stroke = group.stroke;
    if (group.strokeWidth !== undefined) layer.strokeWidth = group.strokeWidth;
    for (const frame of group.frames) {
      layer.keyframes.push({ t: frame.t, x: frame.x, y: frame.y, rot: frame.rot, ease: "linear" });
    }
    layers.push(layer);
  }
  return {
    name: spec.name,
    title: spec.title,
    width: spec.width,
    height: spec.height,
    fps: spec.fps,
    duration: spec.duration,
    background: spec.background,
    layers,
  };
}
