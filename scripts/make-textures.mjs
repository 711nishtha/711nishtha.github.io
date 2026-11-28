// Generates the paper textures as small seamless bitmap tiles (run once; output is committed).
// Bitmaps are decoded once and tiled for free — unlike SVG filter backgrounds, which
// the browser re-renders for every painted tile.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('public/tex', { recursive: true });
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Fine grain: per-pixel alpha noise in a single colour, quantised so PNG compresses well.
async function grain(file, rgb, maxAlpha, size = 128) {
  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const a = Math.round(Math.pow(rand(), 1.6) * 6) / 6; // skewed toward clean paper
    buf.set([...rgb, Math.round(a * maxAlpha)], i * 4);
  }
  const info = await sharp(buf, { raw: { width: size, height: size, channels: 4 } }).png({ compressionLevel: 9, palette: true }).toFile(file);
  console.log(file, info.size);
}

// Mottle: smooth low-frequency blotches. A small random grid is tiled 3×3, upscaled
// smoothly, and the centre cut out, so the tile wraps without a seam.
async function mottle(file, rgb, maxAlpha, cells = 10, size = 480) {
  const n = cells * 3, small = Buffer.alloc(n * n * 4);
  const base = Array.from({ length: cells * cells }, rand);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) small.set([...rgb, Math.round(base[(y % cells) * cells + (x % cells)] * maxAlpha)], (y * n + x) * 4);
  const big = await sharp(small, { raw: { width: n, height: n, channels: 4 } }).resize(size * 3, size * 3, { kernel: 'cubic' }).blur(size / cells / 3).raw().toBuffer();
  const info = await sharp(big, { raw: { width: size * 3, height: size * 3, channels: 4 } })
    .extract({ left: size, top: size, width: size, height: size })
    .webp({ quality: 60, alphaQuality: 50 })
    .toFile(file);
  console.log(file, info.size);
}

await grain('public/tex/grain.png', [38, 28, 22], 13);
await grain('public/tex/grain-ink.png', [242, 235, 221], 11);
await mottle('public/tex/mottle.webp', [120, 92, 60], 15);
