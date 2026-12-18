function makeBox(colors) {
  let rMin = 255;
  let rMax = 0;
  let gMin = 255;
  let gMax = 0;
  let bMin = 255;
  let bMax = 0;
  for (const c of colors) {
    if (c[0] < rMin) rMin = c[0];
    if (c[0] > rMax) rMax = c[0];
    if (c[1] < gMin) gMin = c[1];
    if (c[1] > gMax) gMax = c[1];
    if (c[2] < bMin) bMin = c[2];
    if (c[2] > bMax) bMax = c[2];
  }
  const spans = [rMax - rMin, gMax - gMin, bMax - bMin];
  let channel = 0;
  if (spans[1] > spans[channel]) channel = 1;
  if (spans[2] > spans[channel]) channel = 2;
  return { colors, channel, range: spans[channel] };
}

function splitBox(box) {
  const ch = box.channel;
  const sorted = box.colors.slice().sort((a, b) => a[ch] - b[ch]);
  const mid = sorted.length >> 1;
  return [makeBox(sorted.slice(0, mid)), makeBox(sorted.slice(mid))];
}

function boxColor(box) {
  let r = 0;
  let g = 0;
  let b = 0;
  for (const c of box.colors) {
    r += c[0];
    g += c[1];
    b += c[2];
  }
  const n = box.colors.length;
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

export function buildPalette(frames, maxColors) {
  const samples = [];
  const step = Math.max(1, Math.floor((frames.length * frames[0].width * frames[0].height) / 30000));
  for (const frame of frames) {
    let counter = 0;
    for (let i = 0; i < frame.rgba.length; i += 4) {
      if (frame.rgba[i + 3] === 0) continue;
      counter++;
      if (counter % step !== 0) continue;
      samples.push([frame.rgba[i], frame.rgba[i + 1], frame.rgba[i + 2]]);
    }
  }
  if (samples.length === 0) return [[0, 0, 0]];
  let boxes = [makeBox(samples)];
  while (boxes.length < maxColors) {
    let bestIndex = -1;
    let bestRange = 0;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].colors.length < 2) continue;
      if (boxes[i].range > bestRange) {
        bestRange = boxes[i].range;
        bestIndex = i;
      }
    }
    if (bestIndex === -1) break;
    const split = splitBox(boxes[bestIndex]);
    boxes.splice(bestIndex, 1, split[0], split[1]);
  }
  return boxes.map(boxColor);
}

function nearestIndex(palette, r, g, b) {
  let best = 0;
  let bestDistance = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    const dr = p[0] - r;
    const dg = p[1] - g;
    const db = p[2] - b;
    const distance = dr * dr + dg * dg + db * db;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }
  return best;
}

export function indexFrame(frame, palette, cache) {
  const indexed = new Uint8Array(frame.width * frame.height);
  for (let i = 0, p = 0; i < frame.rgba.length; i += 4, p++) {
    const r = frame.rgba[i];
    const g = frame.rgba[i + 1];
    const b = frame.rgba[i + 2];
    const key = (r << 16) | (g << 8) | b;
    let index = cache.get(key);
    if (index === undefined) {
      index = nearestIndex(palette, r, g, b);
      cache.set(key, index);
    }
    indexed[p] = index;
  }
  return indexed;
}

class BitWriter {
  constructor() {
    this.bytes = [];
    this.acc = 0;
    this.bits = 0;
  }
  write(code, size) {
    this.acc |= code << this.bits;
    this.bits += size;
    while (this.bits >= 8) {
      this.bytes.push(this.acc & 0xff);
      this.acc >>>= 8;
      this.bits -= 8;
    }
  }
  finish() {
    if (this.bits > 0) this.bytes.push(this.acc & 0xff);
    this.acc = 0;
    this.bits = 0;
    return this.bytes;
  }
}

function lzwEncode(indices, minCodeSize) {
  const writer = new BitWriter();
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map();
  writer.write(clearCode, codeSize);
  if (indices.length === 0) {
    writer.write(eoiCode, codeSize);
    return writer.finish();
  }
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const found = dict.get(key);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    writer.write(prefix, codeSize);
    if (nextCode < 4096) {
      if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
      dict.set(key, nextCode);
      nextCode++;
    } else {
      writer.write(clearCode, codeSize);
      dict = new Map();
      codeSize = minCodeSize + 1;
      nextCode = eoiCode + 1;
    }
    prefix = k;
  }
  writer.write(prefix, codeSize);
  writer.write(eoiCode, codeSize);
  return writer.finish();
}

function pushSubBlocks(bytes, target) {
  let offset = 0;
  while (offset < bytes.length) {
    const size = Math.min(255, bytes.length - offset);
    target.push(size);
    for (let i = 0; i < size; i++) target.push(bytes[offset + i]);
    offset += size;
  }
  target.push(0);
}

export function encodeGif(frames, options) {
  if (frames.length === 0) throw new Error("encodeGif needs at least one frame");
  const width = frames[0].width;
  const height = frames[0].height;
  const delay = options.delayCentiseconds;
  const loop = options.loop;
  const maxColors = options.maxColors;
  const palette = buildPalette(frames, maxColors);
  let tableBits = 1;
  while (1 << tableBits < palette.length) tableBits++;
  if (tableBits > 8) throw new Error("GIF palette cannot exceed 256 colors");
  const out = [];
  for (const char of "GIF89a") out.push(char.charCodeAt(0));
  out.push(width & 0xff, (width >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff);
  out.push(0x80 | ((tableBits - 1) << 4) | (tableBits - 1), 0, 0);
  for (let i = 0; i < 1 << tableBits; i++) {
    const color = palette[i];
    if (color === undefined) out.push(0, 0, 0);
    else out.push(color[0], color[1], color[2]);
  }
  out.push(0x21, 0xff, 0x0b);
  for (const char of "NETSCAPE2.0") out.push(char.charCodeAt(0));
  out.push(0x03, 0x01, loop & 0xff, (loop >> 8) & 0xff, 0x00);
  const cache = new Map();
  const minCodeSize = Math.max(2, tableBits);
  for (const frame of frames) {
    out.push(0x21, 0xf9, 0x04, 0x04, delay & 0xff, (delay >> 8) & 0xff, 0, 0x00);
    out.push(0x2c, 0, 0, 0, 0, width & 0xff, (width >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff, 0);
    out.push(minCodeSize);
    const indexed = indexFrame(frame, palette, cache);
    const compressed = lzwEncode(indexed, minCodeSize);
    pushSubBlocks(compressed, out);
  }
  out.push(0x3b);
  return Buffer.from(out);
}
