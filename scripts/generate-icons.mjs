// Pure Node.js PNG icon generator (no external dependencies)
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

function blend(bg, fg, alpha) {
  const a = clamp(alpha);
  return [
    Math.round(bg[0] * (1 - a) + fg[0] * a),
    Math.round(bg[1] * (1 - a) + fg[1] * a),
    Math.round(bg[2] * (1 - a) + fg[2] * a),
    bg[3]
  ];
}

function renderIcon(size, maskable = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const scale = maskable ? 0.78 : 1.0;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      // Normalized 0..512 coordinate space
      const nx = ((x + 0.5) / size) * 512;
      const ny = ((y + 0.5) / size) * 512;

      // Diagonal emerald-to-teal gradient background
      const t = clamp((nx * 0.55 + ny * 0.45) / 512);
      const c1 = [16, 185, 129]; // #10b981
      const c2 = [15, 118, 110]; // #0f766e
      let pixel = [
        Math.round(lerp(c1[0], c2[0], t)),
        Math.round(lerp(c1[1], c2[1], t)),
        Math.round(lerp(c1[2], c2[2], t)),
        255
      ];

      // Rounded mask for non-maskable icon
      if (!maskable) {
        const dBg = roundedRectSDF(nx, ny, 256, 256, 256, 256, 114);
        const bgAlpha = clamp(1 - dBg / 1.5);
        pixel[3] = Math.round(bgAlpha * 255);
      }

      // Soft ambient highlight circles
      const dC1 = Math.hypot(nx - 410, ny - 108) - 125;
      if (dC1 < 2) pixel = blend(pixel, [255, 255, 255], clamp(1 - dC1 / 2) * 0.09);

      const dC2 = Math.hypot(nx - 95, ny - 425) - 145;
      if (dC2 < 2) pixel = blend(pixel, [2, 44, 34], clamp(1 - dC2 / 2) * 0.16);

      // Transform inner shapes for maskable safe-zone
      const sx = (nx - 256) / scale + 256;
      const sy = (ny - 256) / scale + 256;

      // Top flap peek
      const dFlap = roundedRectSDF(sx, sy, 246, 150, 114, 34, 26);
      if (dFlap < 1.5) {
        pixel = blend(pixel, [209, 250, 229], clamp(1 - dFlap / 1.5) * 0.8);
      }

      // Wallet body
      const dWallet = roundedRectSDF(sx, sy, 256, 268, 160, 112, 42);
      if (dWallet < 1.5) {
        const wy = clamp((sy - 156) / 224);
        const wCol = [
          Math.round(lerp(255, 236, wy)),
          Math.round(lerp(255, 253, wy)),
          Math.round(lerp(255, 245, wy))
        ];
        pixel = blend(pixel, wCol, clamp(1 - dWallet / 1.5) * 0.96);
      }

      // Subtle card header bars
      const dBarTop1 = roundedRectSDF(sx, sy, 196, 208, 60, 8, 8);
      if (dBarTop1 < 1.5) {
        pixel = blend(pixel, [16, 185, 129], clamp(1 - dBarTop1 / 1.5) * 0.28);
      }
      const dBarTop2 = roundedRectSDF(sx, sy, 178, 236, 42, 6, 6);
      if (dBarTop2 < 1.5) {
        pixel = blend(pixel, [16, 185, 129], clamp(1 - dBarTop2 / 1.5) * 0.18);
      }

      // Chart spark bars inside wallet
      const dB1 = roundedRectSDF(sx, sy, 147, 330, 11, 14, 6);
      if (dB1 < 1.5) pixel = blend(pixel, [16, 185, 129], clamp(1 - dB1 / 1.5) * 0.5);
      const dB2 = roundedRectSDF(sx, sy, 179, 320, 11, 24, 6);
      if (dB2 < 1.5) pixel = blend(pixel, [16, 185, 129], clamp(1 - dB2 / 1.5) * 0.72);
      const dB3 = roundedRectSDF(sx, sy, 211, 310, 11, 34, 6);
      if (dB3 < 1.5) pixel = blend(pixel, [5, 150, 105], clamp(1 - dB3 / 1.5) * 1);

      // Wallet clasp strap
      const dStrap = roundedRectSDF(sx, sy, 360, 268, 68, 40, 26);
      if (dStrap < 1.5) {
        pixel = blend(pixel, [4, 120, 87], clamp(1 - dStrap / 1.5));
      }

      // Clasp button
      const dBtn = Math.hypot(sx - 332, sy - 268) - 16;
      if (dBtn < 1.5) pixel = blend(pixel, [255, 255, 255], clamp(1 - dBtn / 1.5));
      const dDot = Math.hypot(sx - 332, sy - 268) - 7;
      if (dDot < 1.5) pixel = blend(pixel, [16, 185, 129], clamp(1 - dDot / 1.5));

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
console.log('Generated PWA PNG icons successfully.');
