import { mat4FromEuler, mat4Identity, mat4Multiply, mat4RotateY, mat4Scale, mat4Translate, transformPoint, vAdd, vCross, vNorm, vSub, vLen } from "./vec.mjs";
import { valueOr } from "./values.mjs";

export function emptyBuilder() {
  return { positions: [], triangles: [], colors: [] };
}

function pushTri(builder, a, b, c, color) {
  const base = builder.positions.length;
  builder.positions.push(a, b, c);
  builder.triangles.push([base, base + 1, base + 2]);
  builder.colors.push(color);
}

function pushQuad(builder, a, b, c, d, color) {
  pushTri(builder, a, b, c, color);
  pushTri(builder, a, c, d, color);
}

function pushIndexedTri(builder, i0, i1, i2, color) {
  builder.triangles.push([i0, i1, i2]);
  builder.colors.push(color);
}

function resolveValue(value, params) {
  if (typeof value === "string") {
    if (!value.startsWith("$")) return value;
    const name = value.slice(1);
    if (params[name] === undefined) throw new Error(`Unknown model parameter: ${name}`);
    return params[name];
  }
  if (Array.isArray(value)) return value.map((item) => resolveValue(item, params));
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value)) out[key] = resolveValue(value[key], params);
    return out;
  }
  return value;
}

export function resolveOp(op, params) {
  return resolveValue(op, params);
}

function opMatrix(op) {
  const px = valueOr(op.x, 0);
  const py = valueOr(op.y, 0);
  const pz = valueOr(op.z, 0);
  let m = mat4Identity();
  if (op.rotate !== undefined) m = mat4FromEuler(op.rotate[0], op.rotate[1], op.rotate[2]);
  if (op.op !== "torusKnot" && op.scale !== undefined) {
    if (Array.isArray(op.scale)) m = mat4Multiply(m, mat4Scale(op.scale[0], op.scale[1], op.scale[2]));
    else m = mat4Multiply(m, mat4Scale(op.scale, op.scale, op.scale));
  }
  if (op.translate !== undefined) m = mat4Multiply(mat4Translate(op.translate[0], op.translate[1], op.translate[2]), m);
  m = mat4Multiply(mat4Translate(px, py, pz), m);
  return m;
}

function opColor(op, palette) {
  if (op.color !== undefined) return op.color;
  return palette;
}

function addGeometry(builder, geom, matrix, color, flat) {
  const transformed = geom.positions.map((p) => transformPoint(matrix, p).slice(0, 3));
  if (flat) {
    for (const [a, b, c] of geom.triangles) pushTri(builder, transformed[a], transformed[b], transformed[c], color);
    return;
  }
  const offset = builder.positions.length;
  for (const p of transformed) builder.positions.push(p);
  for (const [a, b, c] of geom.triangles) {
    builder.triangles.push([offset + a, offset + b, offset + c]);
    builder.colors.push(color);
  }
}

export function boxGeometry(w, h, d) {
  const x = w / 2;
  const y = h / 2;
  const z = d / 2;
  const faces = [
    [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]],
    [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]],
    [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]],
    [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]],
    [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]],
    [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]],
  ];
  const builder = emptyBuilder();
  for (const face of faces) pushQuad(builder, face[0], face[1], face[2], face[3], "#000000");
  return { positions: builder.positions, triangles: builder.triangles };
}

export function sphereGeometry(radius, segments, rings) {
  const positions = [];
  const triangles = [];
  const pushRing = (v) => {
    const phi = (v / rings) * Math.PI;
    const y = radius * Math.cos(phi);
    const r = radius * Math.sin(phi);
    const ring = [];
    for (let j = 0; j < segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      ring.push(positions.length);
      positions.push([r * Math.cos(theta), y, r * Math.sin(theta)]);
    }
    return ring;
  };
  const top = positions.length;
  positions.push([0, radius, 0]);
  const ringsList = [];
  for (let i = 1; i < rings; i++) ringsList.push(pushRing(i));
  const bottom = positions.length;
  positions.push([0, -radius, 0]);
  for (let j = 0; j < segments; j++) {
    const j2 = (j + 1) % segments;
    triangles.push([top, ringsList[0][j2], ringsList[0][j]]);
  }
  for (let i = 0; i < ringsList.length - 1; i++) {
    const a = ringsList[i];
    const b = ringsList[i + 1];
    for (let j = 0; j < segments; j++) {
      const j2 = (j + 1) % segments;
      triangles.push([a[j], a[j2], b[j]]);
      triangles.push([a[j2], b[j2], b[j]]);
    }
  }
  const last = ringsList[ringsList.length - 1];
  for (let j = 0; j < segments; j++) {
    const j2 = (j + 1) % segments;
    triangles.push([last[j], last[j2], bottom]);
  }
  return { positions, triangles };
}

export function latheGeometry(profile, segments) {
  const positions = [];
  const triangles = [];
  const rings = [];
  for (const point of profile) {
    const r = point[0];
    const y = point[1];
    if (r <= 1e-9) {
      rings.push({ pole: positions.length });
      positions.push([0, y, 0]);
      continue;
    }
    const ring = [];
    for (let j = 0; j < segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      ring.push(positions.length);
      positions.push([r * Math.cos(theta), y, r * Math.sin(theta)]);
    }
    rings.push({ ring });
  }
  const connect = (a, b) => {
    if (a.pole !== undefined && b.pole !== undefined) return;
    if (a.pole !== undefined) {
      for (let j = 0; j < segments; j++) {
        const j2 = (j + 1) % segments;
        triangles.push([a.pole, b.ring[j], b.ring[j2]]);
      }
      return;
    }
    if (b.pole !== undefined) {
      for (let j = 0; j < segments; j++) {
        const j2 = (j + 1) % segments;
        triangles.push([a.ring[j], b.pole, a.ring[j2]]);
      }
      return;
    }
    for (let j = 0; j < segments; j++) {
      const j2 = (j + 1) % segments;
      const a0 = a.ring[j];
      const a1 = a.ring[j2];
      const b0 = b.ring[j];
      const b1 = b.ring[j2];
      triangles.push([a0, b0, b1]);
      triangles.push([a0, b1, a1]);
    }
  };
  for (let i = 0; i < rings.length - 1; i++) connect(rings[i], rings[i + 1]);
  return { positions, triangles };
}

export function cylinderGeometry(radius, height, segments) {
  const y0 = 0;
  const y1 = height;
  const builder = emptyBuilder();
  const side = latheGeometry([[radius, y0], [radius, y1]], segments);
  for (const p of side.positions) builder.positions.push(p);
  for (const [a, b, c] of side.triangles) pushIndexedTri(builder, a, b, c, "#000000");
  for (let j = 0; j < segments; j++) {
    const t0 = (j / segments) * Math.PI * 2;
    const t1 = ((j + 1) / segments) * Math.PI * 2;
    const p0 = [radius * Math.cos(t0), y0, radius * Math.sin(t0)];
    const p1 = [radius * Math.cos(t1), y0, radius * Math.sin(t1)];
    pushTri(builder, [0, y0, 0], p0, p1, "#000000");
    const q0 = [radius * Math.cos(t0), y1, radius * Math.sin(t0)];
    const q1 = [radius * Math.cos(t1), y1, radius * Math.sin(t1)];
    pushTri(builder, [0, y1, 0], q0, q1, "#000000");
  }
  return { positions: builder.positions, triangles: builder.triangles };
}

export function coneGeometry(radius, height, segments) {
  const builder = emptyBuilder();
  const profile = [[radius, 0], [radius * 0.5, height * 0.5], [0, height]];
  const side = latheGeometry(profile, segments);
  for (const p of side.positions) builder.positions.push(p);
  for (const [a, b, c] of side.triangles) pushIndexedTri(builder, a, b, c, "#000000");
  for (let j = 0; j < segments; j++) {
    const t0 = (j / segments) * Math.PI * 2;
    const t1 = ((j + 1) / segments) * Math.PI * 2;
    const p0 = [radius * Math.cos(t0), 0, radius * Math.sin(t0)];
    const p1 = [radius * Math.cos(t1), 0, radius * Math.sin(t1)];
    pushTri(builder, [0, 0, 0], p0, p1, "#000000");
  }
  return { positions: builder.positions, triangles: builder.triangles };
}

export function capsuleGeometry(radius, height, segments, halfRings) {
  const profile = [];
  const straight = height;
  for (let i = 0; i <= halfRings; i++) {
    const phi = (i / halfRings) * (Math.PI / 2);
    profile.push([radius * Math.sin(phi), -radius * Math.cos(phi)]);
  }
  for (let i = 0; i <= halfRings; i++) {
    const phi = (Math.PI / 2) * (1 - i / halfRings);
    profile.push([radius * Math.sin(phi), straight + radius * Math.cos(phi)]);
  }
  return latheGeometry(profile, segments);
}

export function torusGeometry(radius, tube, segments, tubular) {
  const positions = [];
  const triangles = [];
  for (let i = 0; i < segments; i++) {
    const u = (i / segments) * Math.PI * 2;
    for (let j = 0; j < tubular; j++) {
      const v = (j / tubular) * Math.PI * 2;
      const rr = radius + tube * Math.cos(v);
      positions.push([rr * Math.cos(u), tube * Math.sin(v), rr * Math.sin(u)]);
    }
  }
  const idx = (i, j) => (i % segments) * tubular + (j % tubular);
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < tubular; j++) {
      const a = idx(i, j);
      const b = idx(i, j + 1);
      const c = idx(i + 1, j + 1);
      const d = idx(i + 1, j);
      triangles.push([a, b, c]);
      triangles.push([a, c, d]);
    }
  }
  return { positions, triangles };
}

export function torusKnotGeometry(scale, tube, p, q, segments, tubular) {
  const positions = [];
  const triangles = [];
  const centers = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (2 + Math.cos(q * t));
    centers.push([r * Math.cos(p * t), scale * Math.sin(q * t), r * Math.sin(p * t)]);
  }
  for (let i = 0; i < segments; i++) {
    const prev = centers[(i - 1 + segments) % segments];
    const next = centers[(i + 1) % segments];
    const tangent = vNorm(vSub(next, prev));
    let normal = vCross(tangent, [0, 1, 0]);
    if (vLen(normal) < 1e-6) normal = vCross(tangent, [0, 0, 1]);
    normal = vNorm(normal);
    const binormal = vNorm(vCross(tangent, normal));
    for (let j = 0; j < tubular; j++) {
      const v = (j / tubular) * Math.PI * 2;
      const offset = vAdd(vScaleLocal(normal, Math.cos(v) * tube), vScaleLocal(binormal, Math.sin(v) * tube));
      positions.push(vAdd(centers[i], offset));
    }
  }
  const idx = (i, j) => (i % segments) * tubular + (j % tubular);
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < tubular; j++) {
      const a = idx(i, j);
      const b = idx(i, j + 1);
      const c = idx(i + 1, j + 1);
      const d = idx(i + 1, j);
      triangles.push([a, c, b]);
      triangles.push([a, d, c]);
    }
  }
  return { positions, triangles };
}

function vScaleLocal(v, s) {
  return [v[0] * s, v[1] * s, v[2] * s];
}

function signedAreaXZ(polygon) {
  let area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return area / 2;
}

export function roundedRectPolygon(w, h, radius, cornerSegments) {
  const r = Math.min(radius, w / 2, h / 2);
  const corners = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, (3 * Math.PI) / 2],
  ];
  const points = [];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= cornerSegments; i++) {
      const angle = start + (i / cornerSegments) * (Math.PI / 2);
      points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
  }
  return points;
}

function earClip(polygon) {
  const n = polygon.length;
  const avail = [];
  for (let i = 0; i < n; i++) avail.push(i);
  const triangles = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (avail.length > 3 && guard < n * n) {
    guard++;
    let clipped = false;
    for (let i = 0; i < avail.length; i++) {
      const ia = avail[(i - 1 + avail.length) % avail.length];
      const ib = avail[i];
      const ic = avail[(i + 1) % avail.length];
      const a = polygon[ia];
      const b = polygon[ib];
      const c = polygon[ic];
      if (cross(a, b, c) <= 1e-12) continue;
      let inside = false;
      for (const other of avail) {
        if (other === ia || other === ib || other === ic) continue;
        const p = polygon[other];
        if (cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0) {
          inside = true;
          break;
        }
      }
      if (inside) continue;
      triangles.push([ia, ib, ic]);
      avail.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (avail.length === 3) triangles.push([avail[0], avail[1], avail[2]]);
  return triangles;
}

export function extrudeGeometry(polygonInput, depth, smooth) {
  let polygon = polygonInput.map((p) => [p[0], p[1]]);
  if (signedAreaXZ(polygon) < 0) polygon = polygon.slice().reverse();
  const n = polygon.length;
  const builder = emptyBuilder();
  const caps = earClip(polygon);
  for (const [a, b, c] of caps) {
    const pa = polygon[a];
    const pb = polygon[b];
    const pc = polygon[c];
    pushTri(builder, [pa[0], depth, pa[1]], [pc[0], depth, pc[1]], [pb[0], depth, pb[1]], "#000000");
    pushTri(builder, [pa[0], 0, pa[1]], [pb[0], 0, pb[1]], [pc[0], 0, pc[1]], "#000000");
  }
  if (smooth) {
    const offset = builder.positions.length;
    for (let i = 0; i < n; i++) {
      builder.positions.push([polygon[i][0], 0, polygon[i][1]]);
      builder.positions.push([polygon[i][0], depth, polygon[i][1]]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const b0 = offset + i * 2;
      const t0 = b0 + 1;
      const b1 = offset + j * 2;
      const t1 = b1 + 1;
      pushIndexedTri(builder, b0, t1, b1, "#000000");
      pushIndexedTri(builder, b0, t0, t1, "#000000");
    }
  } else {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p0 = polygon[i];
      const p1 = polygon[j];
      const A = [p0[0], 0, p0[1]];
      const B = [p1[0], 0, p1[1]];
      const C = [p1[0], depth, p1[1]];
      const D = [p0[0], depth, p0[1]];
      pushTri(builder, A, C, B, "#000000");
      pushTri(builder, A, D, C, "#000000");
    }
  }
  return { positions: builder.positions, triangles: builder.triangles };
}

export function gearPolygon(teeth, rOuter, rRoot, toothRatio) {
  const points = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const base = i * step;
    const half = step / 2;
    const flank = half * toothRatio;
    const tip = half * toothRatio * 0.55;
    points.push([Math.cos(base - flank) * rRoot, Math.sin(base - flank) * rRoot]);
    points.push([Math.cos(base - tip) * rOuter, Math.sin(base - tip) * rOuter]);
    points.push([Math.cos(base + tip) * rOuter, Math.sin(base + tip) * rOuter]);
    points.push([Math.cos(base + flank) * rRoot, Math.sin(base + flank) * rRoot]);
  }
  return points;
}

export function buildOp(op, defaultColor) {
  const color = opColor(op, defaultColor);
  const smooth = op.smooth === true;
  const matrix = opMatrix(op);
  const emit = (geom, isSmooth) => ({ geom, matrix, color, flat: op.smooth === false ? true : !isSmooth });
  if (op.op === "box") return emit(boxGeometry(op.w, op.h, op.d), false);
  if (op.op === "sphere") return emit(sphereGeometry(op.radius, op.segments, op.rings), true);
  if (op.op === "cylinder") return emit(cylinderGeometry(op.radius, op.height, op.segments), true);
  if (op.op === "cone") return emit(coneGeometry(op.radius, op.height, op.segments), true);
  if (op.op === "capsule") return emit(capsuleGeometry(op.radius, op.height, op.segments, op.halfRings), true);
  if (op.op === "torus") return emit(torusGeometry(op.radius, op.tube, op.segments, op.tubular), true);
  if (op.op === "torusKnot") {
    return emit(torusKnotGeometry(op.scale, op.tube, op.p, op.q, op.segments, op.tubular), true);
  }
  if (op.op === "lathe") return emit(latheGeometry(op.profile, op.segments), true);
  if (op.op === "extrude") {
    let polygon = op.polygon;
    if (op.shape !== undefined) {
      if (op.shape.type !== "roundedRect") throw new Error(`Unsupported extrude shape: ${op.shape.type}`);
      polygon = roundedRectPolygon(op.shape.w, op.shape.h, op.shape.r, op.shape.cornerSegments);
    }
    if (polygon === undefined) throw new Error("extrude needs polygon or shape");
    return emit(extrudeGeometry(polygon, op.depth, smooth), smooth);
  }
  if (op.op === "gear") {
    const polygon = gearPolygon(op.teeth, op.rOuter, op.rRoot, op.toothRatio);
    return emit(extrudeGeometry(polygon, op.depth, smooth), smooth);
  }
  throw new Error(`Unknown model op: ${op.op}`);
}

function appendTransformed(target, source, matrix) {
  const offset = target.positions.length;
  for (const p of source.positions) target.positions.push(transformPoint(matrix, p).slice(0, 3));
  for (let i = 0; i < source.triangles.length; i++) {
    const tri = source.triangles[i];
    target.triangles.push([offset + tri[0], offset + tri[1], offset + tri[2]]);
    target.colors.push(source.colors[i]);
  }
}

function addOp(builder, op, defaultColor) {
  if (op.op === "ring") {
    const center = op.translate;
    for (let i = 0; i < op.count; i++) {
      const angle = (i / op.count) * Math.PI * 2;
      const childBuilder = emptyBuilder();
      addOp(childBuilder, op.child, defaultColor);
      const ringMatrix = mat4Translate(
        center[0] + Math.cos(angle) * op.radius,
        center[1],
        center[2] + Math.sin(angle) * op.radius,
      );
      const rotation = op.rotateChild === true ? mat4RotateY(angle) : mat4Identity();
      appendTransformed(builder, childBuilder, mat4Multiply(ringMatrix, rotation));
    }
    return;
  }
  const part = buildOp(op, defaultColor);
  addGeometry(builder, part.geom, part.matrix, part.color, part.flat);
}

export function buildModel(model, overrides) {
  const params = {};
  if (model.params !== undefined) {
    for (const key of Object.keys(model.params)) params[key] = model.params[key];
  }
  if (overrides !== undefined) {
    for (const key of Object.keys(overrides)) params[key] = overrides[key];
  }
  const builder = emptyBuilder();
  for (const rawOp of model.ops) {
    const op = resolveOp(rawOp, params);
    addOp(builder, op, model.color);
  }
  return finalizeMesh(builder, model.name);
}

export function finalizeMesh(builder, name) {
  const normals = [];
  for (let i = 0; i < builder.positions.length; i++) normals.push([0, 0, 0]);
  const colorSet = new Set();
  for (let t = 0; t < builder.triangles.length; t++) {
    const tri = builder.triangles[t];
    const a = builder.positions[tri[0]];
    const b = builder.positions[tri[1]];
    const c = builder.positions[tri[2]];
    const normal = vCross(vSub(b, a), vSub(c, a));
    normals[tri[0]][0] += normal[0];
    normals[tri[0]][1] += normal[1];
    normals[tri[0]][2] += normal[2];
    normals[tri[1]][0] += normal[0];
    normals[tri[1]][1] += normal[1];
    normals[tri[1]][2] += normal[2];
    normals[tri[2]][0] += normal[0];
    normals[tri[2]][1] += normal[1];
    normals[tri[2]][2] += normal[2];
    colorSet.add(builder.colors[t]);
  }
  for (let i = 0; i < normals.length; i++) {
    const len = vLen(normals[i]);
    if (len > 1e-12) normals[i] = [normals[i][0] / len, normals[i][1] / len, normals[i][2] / len];
    else normals[i] = [0, 1, 0];
  }
  const bounds = computeBounds(builder.positions);
  return {
    name,
    positions: builder.positions,
    normals,
    triangles: builder.triangles,
    colors: builder.colors,
    materials: [...colorSet],
    bounds,
  };
}

export function computeBounds(positions) {
  if (positions.length === 0) throw new Error("Mesh has no vertices");
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of positions) {
    for (let k = 0; k < 3; k++) {
      if (p[k] < min[k]) min[k] = p[k];
      if (p[k] > max[k]) max[k] = p[k];
    }
  }
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  return { min, max, size, center };
}

export function surfaceArea(mesh) {
  let total = 0;
  for (const tri of mesh.triangles) {
    const a = mesh.positions[tri[0]];
    const b = mesh.positions[tri[1]];
    const c = mesh.positions[tri[2]];
    total += vLen(vCross(vSub(b, a), vSub(c, a))) / 2;
  }
  return total;
}

function weldedKey(mesh, index) {
  const p = mesh.positions[index];
  return `${Math.round(p[0] * 10000)},${Math.round(p[1] * 10000)},${Math.round(p[2] * 10000)}`;
}

export function edgeStats(mesh) {
  const counts = new Map();
  for (const tri of mesh.triangles) {
    const keys = [weldedKey(mesh, tri[0]), weldedKey(mesh, tri[1]), weldedKey(mesh, tri[2])];
    const edges = [
      [keys[0], keys[1]],
      [keys[1], keys[2]],
      [keys[2], keys[0]],
    ];
    for (const [a, b] of edges) {
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      const previous = counts.get(key);
      if (previous === undefined) counts.set(key, 1);
      else counts.set(key, previous + 1);
    }
  }
  let boundary = 0;
  let nonManifold = 0;
  for (const count of counts.values()) {
    if (count === 1) boundary++;
    if (count > 2) nonManifold++;
  }
  return { edges: counts.size, boundary, nonManifold };
}

export function validateMesh(mesh) {
  const problems = [];
  if (mesh.positions.length === 0) problems.push("no vertices");
  if (mesh.triangles.length === 0) problems.push("no triangles");
  for (let i = 0; i < mesh.positions.length; i++) {
    const p = mesh.positions[i];
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2])) {
      problems.push(`non-finite vertex ${i}`);
      break;
    }
  }
  let degenerate = 0;
  for (const tri of mesh.triangles) {
    if (tri[0] < 0 || tri[1] < 0 || tri[2] < 0) problems.push("negative index");
    if (tri[0] >= mesh.positions.length || tri[1] >= mesh.positions.length || tri[2] >= mesh.positions.length) {
      problems.push("index out of range");
      break;
    }
    const a = mesh.positions[tri[0]];
    const b = mesh.positions[tri[1]];
    const c = mesh.positions[tri[2]];
    if (vLen(vCross(vSub(b, a), vSub(c, a))) < 1e-12) degenerate++;
  }
  if (degenerate > 0) problems.push(`${degenerate} degenerate triangles`);
  return problems;
}
