// Pure Node.js PNG icon generator (no external dependencies)
// Generates obsidian tiles with the monochrome (#f5f5f4) line mark used across the app.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function roundedRectSDF(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return out + inside - r;
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

function blend(bg, fg, alpha) {
  const a = clamp(alpha);
  return [
    Math.round(lerp(bg[0], fg[0], a)),
    Math.round(lerp(bg[1], fg[1], a)),
    Math.round(lerp(bg[2], fg[2], a)),
    bg[3]
  ];
}

function renderIcon(size, maskable = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const mark = [245, 245, 244]; // #f5f5f4
  const darkSharp = [23, 23, 26]; // #17171a
  const darkDeep = [7, 7, 8]; // #070708
  const stroke = 12; // half of the 24px line in 512 space

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      // Normalized 0..512 coordinate space
      const nx = ((x + 0.5) / size) * 512;
      const ny = ((y + 0.5) / size) * 512;

      // Obsidian tile fill (diagonal gradient + soft top glow + fine vertical ribs)
      const t = clamp((nx + ny) / 1024);
      let pixel = [
        Math.round(lerp(darkSharp[0], darkDeep[0], t)),
        Math.round(lerp(darkSharp[1], darkDeep[1], t)),
        Math.round(lerp(darkSharp[2], darkDeep[2], t)),
        255
      ];

      const glow = clamp(1 - Math.hypot((nx - 164) / 300, ny / 320)) * 0.11;
      if (glow > 0) pixel = blend(pixel, [255, 255, 255], glow);

      if (Math.floor(nx) % 12 === 0) {
        pixel = blend(pixel, [255, 255, 255], 0.035);
      }

      // Rounded corners for standard icons; maskable icons bleed to the edges
      if (!maskable) {
        const dOuter = roundedRectSDF(nx, ny, 256, 256, 256, 256, 116);
        if (dOuter > 0) {
          const alpha = clamp(0.5 - dOuter / 1.2);
          pixel[3] = Math.round(alpha * 255);
        }
        // Hairline inner border
        const dBorder = roundedRectSDF(nx, ny, 256, 256, 254.5, 254.5, 114.5);
        if (Math.abs(dBorder) < 1.2) {
          pixel = blend(pixel, [255, 255, 255], 0.08 * clamp(1 - Math.abs(dBorder) / 1.2));
        }
      }

      // Wallet body outline
      const dWallet = roundedRectSDF(nx, ny, 256, 256, 120, 84, 46);
      const walletDist = Math.abs(dWallet);
      const walletAlpha = clamp((stroke + 1.2 - walletDist) / 1.2);

      // Clasp pocket: straight top/bottom arms + left semicircle
      const dTop = segmentDistance(nx, ny, 314, 222, 376, 222);
      const dBottom = segmentDistance(nx, ny, 314, 290, 376, 290);
      const dArc =
        nx <= 314
          ? Math.abs(Math.hypot(nx - 314, ny - 256) - 34)
          : Math.min(Math.hypot(nx - 314, ny - 222), Math.hypot(nx - 314, ny - 290));
      const pocketDist = Math.min(dTop, dBottom, dArc);
      const pocketAlpha = clamp((stroke + 1.2 - pocketDist) / 1.2);

      // Clasp dot
      const dotDist = Math.hypot(nx - 326, ny - 256);
      const dotAlpha = clamp((13.5 - dotDist) / 1.5);

      const markAlpha = Math.max(walletAlpha, pocketAlpha, dotAlpha);
      if (markAlpha > 0) pixel = blend(pixel, mark, markAlpha);

      const i = rowStart + 1 + x * 4;
      raw[i] = pixel[0];
      raw[i + 1] = pixel[1];
      raw[i + 2] = pixel[2];
      raw[i + 3] = pixel[3];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon-192.png'), renderIcon(192, false));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), renderIcon(512, false));
fs.writeFileSync(path.join(outDir, 'icon-maskable-512.png'), renderIcon(512, true));
console.log('Generated obsidian/monochrome PWA PNG icons successfully.');
