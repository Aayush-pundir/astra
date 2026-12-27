// Derives web-size cut-outs from the ASTRA planet pictures, whose files stay untouched. Black sky becomes transparent.
import sharp from 'sharp'; import { mkdirSync } from 'node:fs';
mkdirSync('src/art', { recursive: true });
await Promise.all(['sun', 'earth', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].map(async (p) => {
  const { data, info } = await sharp(`assets/astra/assets/${p}.webp`).resize(640, 640).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) { const m = Math.max(data[i], data[i + 1], data[i + 2]); out[j] = data[i]; out[j + 1] = data[i + 1]; out[j + 2] = data[i + 2]; out[j + 3] = Math.max(0, Math.min(255, ((m - 12) / 32) * 255)); }
  const r = await sharp(out, { raw: { width: 640, height: 640, channels: 4 } }).webp({ quality: 84 }).toFile(`src/art/${p}.webp`); console.log(p, r.size);
}));
