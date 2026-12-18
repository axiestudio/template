import { mat4LookAt, mat4Multiply, mat4Ortho, mat4Perspective, transformPoint, vCross, vNorm } from "./vec.mjs";
import { parseHexColor } from "./png.mjs";
import { downsample } from "./raster2d.mjs";

const LIGHT = vNorm([-0.55, 0.82, 0.5]);
const SHADOW_SIZE = 1024;

function smoothStep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildShadowMap(worldPositions, triangles, lightVP) {
  const depth = new Float32Array(SHADOW_SIZE * SHADOW_SIZE).fill(Infinity);
  const projected = new Float64Array(worldPositions.length * 3);
  for (let i = 0; i < worldPositions.length; i++) {
    const p = transformPoint(lightVP, worldPositions[i]);
    projected[i * 3] = (p[0] * 0.5 + 0.5) * SHADOW_SIZE;
    projected[i * 3 + 1] = (1 - (p[1] * 0.5 + 0.5)) * SHADOW_SIZE;
    projected[i * 3 + 2] = p[2];
  }
  for (const tri of triangles) {
    const i0 = tri[0] * 3;
    const i1 = tri[1] * 3;
    const i2 = tri[2] * 3;
    const x0 = projected[i0];
    const y0 = projected[i0 + 1];
    const z0 = projected[i0 + 2];
    const x1 = projected[i1];
    const y1 = projected[i1 + 1];
    const z1 = projected[i1 + 2];
    const x2 = projected[i2];
    const y2 = projected[i2 + 1];
    const z2 = projected[i2 + 2];
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (Math.abs(area) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(SHADOW_SIZE - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(SHADOW_SIZE - 1, Math.ceil(Math.max(y0, y1, y2)));
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const cx = px + 0.5;
        const cy = py + 0.5;
        const w0 = ((x1 - cx) * (y2 - cy) - (y1 - cy) * (x2 - cx)) / area;
        const w1 = ((x2 - cx) * (y0 - cy) - (y2 - cy) * (x0 - cx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * z0 + w1 * z1 + w2 * z2;
        const index = py * SHADOW_SIZE + px;
        if (z < depth[index]) depth[index] = z;
      }
    }
  }
  return depth;
}

function shadowFactor(shadowMap, lightVP, worldPos) {
  const p = transformPoint(lightVP, worldPos);
  const u = (p[0] * 0.5 + 0.5) * SHADOW_SIZE - 0.5;
  const v = (1 - (p[1] * 0.5 + 0.5)) * SHADOW_SIZE - 0.5;
  const z = p[2] + 0.009;
  let visible = 0;
  for (let oy = 0; oy < 2; oy++) {
    for (let ox = 0; ox < 2; ox++) {
      const sx = Math.min(SHADOW_SIZE - 1, Math.max(0, Math.round(u + ox * 0.5)));
      const sy = Math.min(SHADOW_SIZE - 1, Math.max(0, Math.round(v + oy * 0.5)));
      if (z <= shadowMap[sy * SHADOW_SIZE + sx]) visible++;
    }
  }
  return visible / 4;
}

function shadePixel(nx, ny, nz, albedo, viewDir, shadow) {
  const nLen = Math.hypot(nx, ny, nz);
  let n0 = nx;
  let n1 = ny;
  let n2 = nz;
  if (nLen > 1e-9) {
    n0 = nx / nLen;
    n1 = ny / nLen;
    n2 = nz / nLen;
  } else {
    n0 = 0;
    n1 = 1;
    n2 = 0;
  }
  const ndl = Math.max(0, n0 * LIGHT[0] + n1 * LIGHT[1] + n2 * LIGHT[2]);
  const fill = Math.max(0, n0 * -0.5 + n1 * 0.25 + n2 * -0.7) * 0.22;
  const hemi = 0.09 + 0.22 * (n1 * 0.5 + 0.5);
  const diffuse = ndl * shadow + fill;
  const hx = LIGHT[0] + viewDir[0];
  const hy = LIGHT[1] + viewDir[1];
  const hz = LIGHT[2] + viewDir[2];
  const hLen = Math.hypot(hx, hy, hz);
  let spec = 0;
  if (hLen > 1e-9) {
    const ndh = Math.max(0, (n0 * hx + n1 * hy + n2 * hz) / hLen);
    spec = ndh ** 46 * 0.36 * shadow;
  }
  const ndv = Math.max(0, n0 * viewDir[0] + n1 * viewDir[1] + n2 * viewDir[2]);
  const rim = (1 - ndv) ** 3 * 0.24;
  const light = hemi + diffuse * 1.0;
  return [
    albedo[0] * light + spec * 255 + rim * 82,
    albedo[1] * light + spec * 255 + rim * 168,
    albedo[2] * light + spec * 255 + rim * 255,
  ];
}

export function renderMesh(mesh, options) {
  const width = options.width;
  const height = options.height;
  const ssaa = options.ssaa;
  const W = width * ssaa;
  const H = height * ssaa;
  const yaw = (options.yaw * Math.PI) / 180;
  const pitch = (options.pitch * Math.PI) / 180;
  const zoom = options.zoom;
  const fovDeg = options.fovDeg;
  const bg = parseHexColor(options.background);

  const bounds = mesh.bounds;
  const maxDim = Math.max(bounds.size[0], bounds.size[1], bounds.size[2]);
  const scale = 2 / maxDim;
  const normalized = mesh.positions.map((p) => [
    (p[0] - bounds.center[0]) * scale,
    (p[1] - bounds.center[1]) * scale,
    (p[2] - bounds.center[2]) * scale,
  ]);
  const groundY = (bounds.min[1] - bounds.center[1]) * scale;
  const fov = (fovDeg * Math.PI) / 180;
  const aspect = W / H;
  const target = [0, 0, 0];
  const dir = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const forward = [-dir[0], -dir[1], -dir[2]];
  const right = vNorm(vCross(forward, [0, 1, 0]));
  const up = vCross(right, forward);
  const tanV = Math.tan(fov / 2) * 0.86;
  const tanH = Math.tan(fov / 2) * aspect * 0.9;
  const nMin = [(bounds.min[0] - bounds.center[0]) * scale, (bounds.min[1] - bounds.center[1]) * scale, (bounds.min[2] - bounds.center[2]) * scale];
  const nMax = [(bounds.max[0] - bounds.center[0]) * scale, (bounds.max[1] - bounds.center[1]) * scale, (bounds.max[2] - bounds.center[2]) * scale];
  let distance = 2;
  for (let ci = 0; ci < 8; ci++) {
    const c = [ci & 1 ? nMax[0] : nMin[0], ci & 2 ? nMax[1] : nMin[1], ci & 4 ? nMax[2] : nMin[2]];
    const cx = Math.abs(c[0] * right[0] + c[1] * right[1] + c[2] * right[2]);
    const cy = Math.abs(c[0] * up[0] + c[1] * up[1] + c[2] * up[2]);
    const cz = c[0] * forward[0] + c[1] * forward[1] + c[2] * forward[2];
    distance = Math.max(distance, cx / tanH - cz, cy / tanV - cz);
  }
  distance = distance / zoom;
  const eye = [dir[0] * distance, dir[1] * distance, dir[2] * distance];
  const view = mat4LookAt(eye, target, [0, 1, 0]);
  const projection = mat4Perspective(fov, aspect, distance * 0.02, distance * 8);
  const viewProjection = mat4Multiply(projection, view);

  const lightView = mat4LookAt([LIGHT[0] * 6, LIGHT[1] * 6, LIGHT[2] * 6], target, [0, 1, 0]);
  const lightProjection = mat4Ortho(-2.2, 2.2, -2.2, 2.2, 0.1, 14);
  const lightVP = mat4Multiply(lightProjection, lightView);

  let shadowMap = null;
  if (options.shadow) shadowMap = buildShadowMap(normalized, mesh.triangles, lightVP);

  const rgba = new Uint8ClampedArray(W * H * 4);
  const depthBuffer = new Float32Array(W * H).fill(Infinity);

  const projected = new Float64Array(normalized.length * 3);
  const invW = new Float64Array(normalized.length);
  const valid = new Uint8Array(normalized.length);
  for (let i = 0; i < normalized.length; i++) {
    const p = transformPoint(viewProjection, normalized[i]);
    if (p[3] <= 0.001) {
      valid[i] = 0;
      continue;
    }
    valid[i] = 1;
    projected[i * 3] = ((p[0] / p[3]) * 0.5 + 0.5) * W;
    projected[i * 3 + 1] = (1 - ((p[1] / p[3]) * 0.5 + 0.5)) * H;
    projected[i * 3 + 2] = p[2] / p[3];
    invW[i] = 1 / p[3];
  }

  const albedoByColor = new Map();
  for (const color of mesh.colors) {
    if (!albedoByColor.has(color)) albedoByColor.set(color, parseHexColor(color));
  }
  const materialColors = mesh.colors.map((color) => albedoByColor.get(color));
  const normals = mesh.normals;

  for (let t = 0; t < mesh.triangles.length; t++) {
    const tri = mesh.triangles[t];
    const i0v = tri[0];
    const i1v = tri[1];
    const i2v = tri[2];
    if (valid[i0v] === 0 || valid[i1v] === 0 || valid[i2v] === 0) continue;
    const x0 = projected[i0v * 3];
    const y0 = projected[i0v * 3 + 1];
    const z0 = projected[i0v * 3 + 2];
    const iw0 = invW[i0v];
    const x1 = projected[i1v * 3];
    const y1 = projected[i1v * 3 + 1];
    const z1 = projected[i1v * 3 + 2];
    const iw1 = invW[i1v];
    const x2 = projected[i2v * 3];
    const y2 = projected[i2v * 3 + 1];
    const z2 = projected[i2v * 3 + 2];
    const iw2 = invW[i2v];
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (Math.abs(area) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    if (maxX < minX || maxY < minY) continue;
    const p0 = normalized[i0v];
    const p1 = normalized[i1v];
    const p2 = normalized[i2v];
    const n0 = normals[i0v];
    const n1 = normals[i1v];
    const n2 = normals[i2v];
    const albedo = materialColors[t];
    for (let py = minY; py <= maxY; py++) {
      const cy = py + 0.5;
      for (let px = minX; px <= maxX; px++) {
        const cx = px + 0.5;
        const w0 = ((x1 - cx) * (y2 - cy) - (y1 - cy) * (x2 - cx)) / area;
        const w1 = ((x2 - cx) * (y0 - cy) - (y2 - cy) * (x0 - cx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const z = w0 * z0 + w1 * z1 + w2 * z2;
        const index = py * W + px;
        if (z >= depthBuffer[index]) continue;
        depthBuffer[index] = z;
        const b0 = w0 * iw0;
        const b1 = w1 * iw1;
        const b2 = w2 * iw2;
        const bSum = b0 + b1 + b2;
        const c0 = b0 / bSum;
        const c1 = b1 / bSum;
        const c2 = b2 / bSum;
        const wx = p0[0] * c0 + p1[0] * c1 + p2[0] * c2;
        const wy = p0[1] * c0 + p1[1] * c1 + p2[1] * c2;
        const wz = p0[2] * c0 + p1[2] * c1 + p2[2] * c2;
        const nx = n0[0] * c0 + n1[0] * c1 + n2[0] * c2;
        const ny = n0[1] * c0 + n1[1] * c1 + n2[1] * c2;
        const nz = n0[2] * c0 + n1[2] * c1 + n2[2] * c2;
        const viewDir = vNorm([eye[0] - wx, eye[1] - wy, eye[2] - wz]);
        let shadow = 1;
        if (shadowMap !== null) shadow = shadowFactor(shadowMap, lightVP, [wx, wy, wz]);
        const lit = shadePixel(nx, ny, nz, albedo, viewDir, shadow);
        const offset = index * 4;
        rgba[offset] = Math.min(255, Math.max(0, lit[0]));
        rgba[offset + 1] = Math.min(255, Math.max(0, lit[1]));
        rgba[offset + 2] = Math.min(255, Math.max(0, lit[2]));
        rgba[offset + 3] = 255;
      }
    }
  }

  const tanHalf = Math.tan(fov / 2);
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const index = py * W + px;
      if (depthBuffer[index] !== Infinity) continue;
      const vx = (px + 0.5) / W;
      const vy = (py + 0.5) / H;
      const glow = Math.max(0, 1 - Math.hypot((vx - 0.5) * 1.2, (vy - 0.42) * 1.25) * 1.55);
      let r = bg[0] + glow * 8;
      let g = bg[1] + glow * 20;
      let b = bg[2] + glow * 40;
      if (options.ground) {
        const ndcX = vx * 2 - 1;
        const ndcY = 1 - vy * 2;
        const dir = vNorm([
          forward[0] + right[0] * ndcX * tanHalf * aspect + up[0] * ndcY * tanHalf,
          forward[1] + right[1] * ndcX * tanHalf * aspect + up[1] * ndcY * tanHalf,
          forward[2] + right[2] * ndcX * tanHalf * aspect + up[2] * ndcY * tanHalf,
        ]);
        if (dir[1] < -1e-5) {
          const tt = (groundY - eye[1]) / dir[1];
          if (tt > 0) {
            const hx = eye[0] + dir[0] * tt;
            const hz = eye[2] + dir[2] * tt;
            const dist = Math.hypot(hx, hz);
            const fade = 1 - smoothStep(1.1, 4.6, dist);
            if (fade > 0) {
              let shadow = 1;
              if (shadowMap !== null) shadow = shadowFactor(shadowMap, lightVP, [hx, groundY, hz]);
              const tint = 0.4 + 0.6 * shadow;
              const near = Math.max(0, 1 - dist / 2.2);
              const gr = bg[0] + 18 * tint + near * 8;
              const gg = bg[1] + 24 * tint + near * 16;
              const gb = bg[2] + 36 * tint + near * 30;
              const mix = fade * 0.92;
              r = r * (1 - mix) + gr * mix;
              g = g * (1 - mix) + gg * mix;
              b = b * (1 - mix) + gb * mix;
            }
          }
        }
      }
      const offset = index * 4;
      rgba[offset] = Math.min(255, Math.max(0, r));
      rgba[offset + 1] = Math.min(255, Math.max(0, g));
      rgba[offset + 2] = Math.min(255, Math.max(0, b));
      rgba[offset + 3] = 255;
    }
  }

  const finalCanvas = ssaa === 1 ? { width: W, height: H, rgba } : downsample({ width: W, height: H, rgba }, ssaa);
  return { width: finalCanvas.width, height: finalCanvas.height, rgba: finalCanvas.rgba };
}

export function renderDefaults() {
  return {
    yaw: 36,
    pitch: 22,
    zoom: 1,
    fovDeg: 32,
    background: "#07090D",
    shadow: true,
    ground: true,
    ssaa: 2,
  };
}
