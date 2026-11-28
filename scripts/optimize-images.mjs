// One-off asset pipeline: resizes source images and writes WebP into public/.
// Usage: node scripts/optimize-images.mjs <rawDir>
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
import { join, parse } from 'node:path';

const raw = process.argv[2];
if (!raw) throw new Error('pass the raw image directory');
for (const f of readdirSync(raw)) {
  const { name } = parse(f);
  const out = join('public/work', `${name}.webp`);
  const info = await sharp(join(raw, f)).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
  console.log(out, info.width, info.height, info.size);
}
