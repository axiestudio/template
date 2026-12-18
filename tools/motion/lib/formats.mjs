import { readFileSync } from "node:fs";
import path from "node:path";
import { round } from "./vec.mjs";
import { parseHexColor } from "./png.mjs";
import { computeBounds } from "./mesh.mjs";

const DEFAULT_COLOR = "#B8C2D0";

function colorName(hex) {
  return `c_${hex.replace("#", "").toUpperCase()}`;
}

export function writeObj(mesh) {
  const lines = [];
  lines.push(`# corbi motion mesh ${mesh.name}`);
  lines.push(`o ${mesh.name}`);
  for (const p of mesh.positions) lines.push(`v ${round(p[0], 5)} ${round(p[1], 5)} ${round(p[2], 5)}`);
  for (const n of mesh.normals) lines.push(`vn ${round(n[0], 5)} ${round(n[1], 5)} ${round(n[2], 5)}`);
  const byColor = new Map();
  for (let i = 0; i < mesh.triangles.length; i++) {
    const color = mesh.colors[i];
    if (!byColor.has(color)) byColor.set(color, []);
    byColor.get(color).push(mesh.triangles[i]);
  }
  for (const [color, tris] of byColor) {
    lines.push(`g ${colorName(color)}`);
    lines.push(`usemtl ${colorName(color)}`);
    for (const tri of tris) {
      const a = tri[0] + 1;
      const b = tri[1] + 1;
      const c = tri[2] + 1;
      lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export function writeStlBinary(mesh) {
  const header = Buffer.alloc(80);
  header.write(`corbi motion mesh ${mesh.name}`.slice(0, 79), 0, "ascii");
  const count = mesh.triangles.length;
  const buffer = Buffer.alloc(84 + count * 50);
  header.copy(buffer, 0);
  buffer.writeUInt32LE(count, 80);
  let offset = 84;
  for (const tri of mesh.triangles) {
    const a = mesh.positions[tri[0]];
    const b = mesh.positions[tri[1]];
    const c = mesh.positions[tri[2]];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len > 0) {
      nx /= len;
      ny /= len;
      nz /= len;
    }
    buffer.writeFloatLE(nx, offset);
    buffer.writeFloatLE(ny, offset + 4);
    buffer.writeFloatLE(nz, offset + 8);
    offset += 12;
    for (const p of [a, b, c]) {
      buffer.writeFloatLE(p[0], offset);
      buffer.writeFloatLE(p[1], offset + 4);
      buffer.writeFloatLE(p[2], offset + 8);
      offset += 12;
    }
    buffer.writeUInt16LE(0, offset);
    offset += 2;
  }
  return buffer;
}

function pad4(buffer, padByte) {
  const rest = buffer.length % 4;
  if (rest === 0) return buffer;
  return Buffer.concat([buffer, Buffer.alloc(4 - rest, padByte)]);
}

export function writeGlb(mesh, meta) {
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  const materials = [];
  const primitives = [];
  let byteLength = 0;
  const pushView = (typedArray, target) => {
    const bytes = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const padded = pad4(bytes, 0);
    bufferViews.push({ buffer: 0, byteOffset: byteLength, byteLength: bytes.length, target });
    chunks.push(padded);
    byteLength += padded.length;
    return bufferViews.length - 1;
  };
  const groups = new Map();
  for (let i = 0; i < mesh.triangles.length; i++) {
    const color = mesh.colors[i];
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(mesh.triangles[i]);
  }
  for (const [color, tris] of groups) {
    const vertexMap = new Map();
    const positions = [];
    const normals = [];
    const indices = [];
    for (const tri of tris) {
      for (const idx of tri) {
        let mapped = vertexMap.get(idx);
        if (mapped === undefined) {
          mapped = positions.length / 3;
          vertexMap.set(idx, mapped);
          const p = mesh.positions[idx];
          const n = mesh.normals[idx];
          positions.push(p[0], p[1], p[2]);
          normals.push(n[0], n[1], n[2]);
        }
        indices.push(mapped);
      }
    }
    const posArray = new Float32Array(positions);
    const normArray = new Float32Array(normals);
    const indexArray = positions.length / 3 > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    const posView = pushView(posArray, 34962);
    const normView = pushView(normArray, 34962);
    const indexView = pushView(indexArray, 34963);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < posArray.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (posArray[i + k] < min[k]) min[k] = posArray[i + k];
        if (posArray[i + k] > max[k]) max[k] = posArray[i + k];
      }
    }
    accessors.push({
      bufferView: posView,
      componentType: 5126,
      count: posArray.length / 3,
      type: "VEC3",
      min,
      max,
    });
    const posAccessor = accessors.length - 1;
    accessors.push({ bufferView: normView, componentType: 5126, count: normArray.length / 3, type: "VEC3" });
    const normAccessor = accessors.length - 1;
    accessors.push({
      bufferView: indexView,
      componentType: indexArray instanceof Uint32Array ? 5125 : 5123,
      count: indexArray.length,
      type: "SCALAR",
    });
    const indexAccessor = accessors.length - 1;
    const rgba = parseHexColor(color);
    materials.push({
      name: colorName(color),
      pbrMetallicRoughness: {
        baseColorFactor: [round(rgba[0] / 255, 4), round(rgba[1] / 255, 4), round(rgba[2] / 255, 4), 1],
        metallicFactor: 0.05,
        roughnessFactor: 0.45,
      },
    });
    primitives.push({
      attributes: { POSITION: posAccessor, NORMAL: normAccessor },
      indices: indexAccessor,
      material: materials.length - 1,
      mode: 4,
    });
  }
  const bin = Buffer.concat(chunks);
  const gltf = {
    asset: { version: "2.0", generator: "corbi-motion mesh-tool" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: mesh.name }],
    meshes: [{ name: mesh.name, primitives }],
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: bin.length }],
  };
  if (meta !== undefined) gltf.asset.extras = meta;
  const jsonBuffer = pad4(Buffer.from(JSON.stringify(gltf), "utf8"), 0x20);
  const binPadded = pad4(bin, 0);
  const total = 12 + 8 + jsonBuffer.length + 8 + binPadded.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jsonBuffer.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  jsonBuffer.copy(out, 20);
  const binStart = 20 + jsonBuffer.length;
  out.writeUInt32LE(binPadded.length, binStart);
  out.writeUInt32LE(0x004e4942, binStart + 4);
  binPadded.copy(out, binStart + 8);
  return out;
}

export function writeMeshJson(mesh, meta) {
  const data = {
    name: mesh.name,
    meta,
    bounds: mesh.bounds,
    positions: mesh.positions.map((p) => [round(p[0], 4), round(p[1], 4), round(p[2], 4)]),
    normals: mesh.normals.map((n) => [round(n[0], 4), round(n[1], 4), round(n[2], 4)]),
    triangles: mesh.triangles,
    colors: mesh.colors,
    materials: mesh.materials,
  };
  return JSON.stringify(data);
}

function meshFromIndexed(name, positions, triangles, colors) {
  const normals = positions.map(() => [0, 0, 0]);
  for (const tri of triangles) {
    const a = positions[tri[0]];
    const b = positions[tri[1]];
    const c = positions[tri[2]];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const idx of tri) {
      normals[idx][0] += nx;
      normals[idx][1] += ny;
      normals[idx][2] += nz;
    }
  }
  for (let i = 0; i < normals.length; i++) {
    const len = Math.hypot(normals[i][0], normals[i][1], normals[i][2]);
    if (len > 1e-12) normals[i] = [normals[i][0] / len, normals[i][1] / len, normals[i][2] / len];
    else normals[i] = [0, 1, 0];
  }
  const materialSet = new Set(colors);
  return {
    name,
    positions,
    normals,
    triangles,
    colors,
    materials: [...materialSet],
    bounds: computeBounds(positions),
  };
}

export function readObj(text, name) {
  const positions = [];
  const triangles = [];
  const colors = [];
  let currentColor = DEFAULT_COLOR;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("v ")) {
      const parts = line.split(/\s+/);
      positions.push([Number(parts[1]), Number(parts[2]), Number(parts[3])]);
    } else if (line.startsWith("usemtl ")) {
      const tag = line.slice(7).trim();
      if (tag.startsWith("c_") && tag.length === 8) currentColor = `#${tag.slice(2)}`;
      else currentColor = DEFAULT_COLOR;
    } else if (line.startsWith("f ")) {
      const parts = line.split(/\s+/).slice(1);
      const face = parts.map((token) => Number(token.split("/")[0]) - 1);
      for (let i = 1; i + 1 < face.length; i++) {
        triangles.push([face[0], face[i], face[i + 1]]);
        colors.push(currentColor);
      }
    }
  }
  return meshFromIndexed(name, positions, triangles, colors);
}

export function readStl(buffer, name) {
  if (buffer.length >= 84) {
    const count = buffer.readUInt32LE(80);
    if (84 + count * 50 === buffer.length) {
      const positions = [];
      const triangles = [];
      let offset = 84;
      for (let i = 0; i < count; i++) {
        offset += 12;
        const base = positions.length;
        for (let k = 0; k < 3; k++) {
          positions.push([buffer.readFloatLE(offset), buffer.readFloatLE(offset + 4), buffer.readFloatLE(offset + 8)]);
          offset += 12;
        }
        offset += 2;
        triangles.push([base, base + 1, base + 2]);
      }
      const colors = Array.from({ length: triangles.length }, () => DEFAULT_COLOR);
      return meshFromIndexed(name, positions, triangles, colors);
    }
  }
  const text = buffer.toString("utf8");
  const positions = [];
  const triangles = [];
  const vertexPattern = /vertex\s+(-?[\d.eE+-]+)\s+(-?[\d.eE+-]+)\s+(-?[\d.eE+-]+)/g;
  let match = vertexPattern.exec(text);
  while (match !== null) {
    const base = positions.length;
    positions.push([Number(match[1]), Number(match[2]), Number(match[3])]);
    match = vertexPattern.exec(text);
    if (match === null) break;
    positions.push([Number(match[1]), Number(match[2]), Number(match[3])]);
    match = vertexPattern.exec(text);
    if (match === null) break;
    positions.push([Number(match[1]), Number(match[2]), Number(match[3])]);
    triangles.push([base, base + 1, base + 2]);
    match = vertexPattern.exec(text);
  }
  const colors = Array.from({ length: triangles.length }, () => DEFAULT_COLOR);
  return meshFromIndexed(name, positions, triangles, colors);
}

export function meshFromJsonObject(data) {
  return meshFromIndexed(
    data.name,
    data.positions.map((p) => [p[0], p[1], p[2]]),
    data.triangles.map((t) => [t[0], t[1], t[2]]),
    data.colors.slice(),
  );
}

export function readMeshFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const base = path.basename(filePath, ext);
  if (ext === ".obj") return readObj(readFileSync(filePath, "utf8"), base);
  if (ext === ".stl") return readStl(readFileSync(filePath), base);
  if (ext === ".mesh.json" || ext === ".json") {
    const file = filePath.toLowerCase().endsWith(".mesh.json") ? filePath : `${filePath}.mesh.json`;
    return meshFromJsonObject(JSON.parse(readFileSync(file, "utf8")));
  }
  throw new Error(`Unsupported mesh format: ${ext} (use .obj, .stl, .mesh.json)`);
}
