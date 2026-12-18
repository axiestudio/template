import { parseHexColor } from "./png.mjs";

export function createCanvas(width, height, backgroundHex) {
  const rgba = new Uint8Array(width * height * 4);
  const bg = parseHexColor(backgroundHex);
  for (let i = 0; i < width * height * 4; i += 4) {
    rgba[i] = bg[0];
    rgba[i + 1] = bg[1];
    rgba[i + 2] = bg[2];
    rgba[i + 3] = 255;
  }
  return { width, height, rgba };
}

export function blendPixel(canvas, x, y, color, coverage) {
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
  const offset = (y * canvas.width + x) * 4;
  const alpha = (color[3] / 255) * coverage;
  if (alpha <= 0) return;
  const inv = 1 - alpha;
  canvas.rgba[offset] = Math.round(color[0] * alpha + canvas.rgba[offset] * inv);
  canvas.rgba[offset + 1] = Math.round(color[1] * alpha + canvas.rgba[offset + 1] * inv);
  canvas.rgba[offset + 2] = Math.round(color[2] * alpha + canvas.rgba[offset + 2] * inv);
  canvas.rgba[offset + 3] = 255;
}

export function fillPolygon(canvas, points, color, alphaScale) {
  if (points.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  const startY = Math.max(0, Math.floor(minY));
  const endY = Math.min(canvas.height - 1, Math.ceil(maxY));
  const colorWithAlpha = [color[0], color[1], color[2], Math.round(color[3] * alphaScale)];
  for (let y = startY; y <= endY; y++) {
    const sampleY = y + 0.5;
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const ay = a[1];
      const by = b[1];
      if (ay === by) continue;
      if (sampleY >= Math.min(ay, by) && sampleY < Math.max(ay, by)) {
        const t = (sampleY - ay) / (by - ay);
        xs.push(a[0] + (b[0] - a[0]) * t);
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.max(0, Math.ceil(xs[i] - 0.5));
      const x1 = Math.min(canvas.width - 1, Math.floor(xs[i + 1] - 0.5));
      for (let x = x0; x <= x1; x++) blendPixel(canvas, x, y, colorWithAlpha, 1);
    }
  }
}

export function circlePoints(cx, cy, radius, segments) {
  const count = segments;
  const points = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return points;
}

export function fillCircle(canvas, cx, cy, radius, color, alphaScale) {
  if (radius <= 0) return;
  const segments = Math.max(16, Math.ceil(radius * 2.2));
  fillPolygon(canvas, circlePoints(cx, cy, radius, segments), color, alphaScale);
}

export function strokePolyline(canvas, points, width, color, closed) {
  if (points.length < 2) return;
  const half = width / 2;
  const segments = closed ? points.length : points.length - 1;
  for (let i = 0; i < segments; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) continue;
    const nx = (-dy / len) * half;
    const ny = (dx / len) * half;
    fillPolygon(
      canvas,
      [
        [a[0] + nx, a[1] + ny],
        [b[0] + nx, b[1] + ny],
        [b[0] - nx, b[1] - ny],
        [a[0] - nx, a[1] - ny],
      ],
      color,
      1,
    );
    fillCircle(canvas, a[0], a[1], half, color, 1);
    fillCircle(canvas, b[0], b[1], half, color, 1);
  }
}

export function downsample(source, factor) {
  if (factor === 1) return source;
  const width = Math.floor(source.width / factor);
  const height = Math.floor(source.height / factor);
  const rgba = new Uint8Array(width * height * 4);
  const total = factor * factor;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < factor; sy++) {
        for (let sx = 0; sx < factor; sx++) {
          const offset = ((y * factor + sy) * source.width + (x * factor + sx)) * 4;
          r += source.rgba[offset];
          g += source.rgba[offset + 1];
          b += source.rgba[offset + 2];
        }
      }
      const target = (y * width + x) * 4;
      rgba[target] = Math.round(r / total);
      rgba[target + 1] = Math.round(g / total);
      rgba[target + 2] = Math.round(b / total);
      rgba[target + 3] = 255;
    }
  }
  return { width, height, rgba };
}

export function roundedRectPoints(x, y, width, height, radius, segments) {
  const r = Math.min(radius, width / 2, height / 2);
  if (r <= 0) return [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
  const corners = [
    [x + width - r, y + r, -Math.PI / 2],
    [x + width - r, y + height - r, 0],
    [x + r, y + height - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ];
  const points = [];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= segments; i++) {
      const angle = start + (i / segments) * (Math.PI / 2);
      points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
  }
  return points;
}
