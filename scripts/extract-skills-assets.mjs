import sharp from 'sharp';
import { mkdir } from 'fs/promises';
import path from 'path';

const src = path.resolve('images/skills/mockup-full.png');
const outDir = path.resolve('images/skills');

const image = sharp(src);
const { width, height } = await image.metadata();
console.log('Source size:', width, height);

const crops = {
  'hero-3d.png': { left: Math.round(width * 0.54), top: Math.round(height * 0.01), width: Math.round(width * 0.44), height: Math.round(height * 0.32) },
  'badge-sparkle.png': { left: Math.round(width * 0.055), top: Math.round(height * 0.19), width: Math.round(width * 0.04), height: Math.round(height * 0.05) },
};

// 10 skill icons — top-left logo area per card (row1 then row2)
const cardCols = [0.055, 0.245, 0.435, 0.625, 0.815];
const cardRows = [0.42, 0.62];
const iconW = Math.round(width * 0.072);
const iconH = Math.round(height * 0.09);
const names = [
  'photoshop', 'illustrator', 'canva', 'figma', 'premiere',
  'capcut', 'cursor', 'chatgpt', 'google-flow', 'after-effects',
];

let i = 0;
for (const row of cardRows) {
  for (const col of cardCols) {
    const name = names[i++];
    crops[`icons/${name}.png`] = {
      left: Math.round(width * (col - 0.004)),
      top: Math.round(height * (row + 0.008)),
      width: iconW,
      height: iconH,
    };
  }
}

// Decorative marks top-right of cards
const decoW = Math.round(width * 0.04);
const decoH = Math.round(height * 0.04);
i = 0;
for (const row of cardRows) {
  for (const col of cardCols) {
    const name = names[i++];
    crops[`deco/${name}.png`] = {
      left: Math.round(width * (col + 0.155)),
      top: Math.round(height * (row - 0.01)),
      width: decoW,
      height: decoH,
    };
  }
}

await mkdir(path.join(outDir, 'icons'), { recursive: true });
await mkdir(path.join(outDir, 'deco'), { recursive: true });

const clamp = (region, w, h) => {
  const left = Math.max(0, Math.min(region.left, w - 1));
  const top = Math.max(0, Math.min(region.top, h - 1));
  const width = Math.min(region.width, w - left);
  const height = Math.min(region.height, h - top);
  return { left, top, width, height };
};

for (const [file, region] of Object.entries(crops)) {
  const dest = path.join(outDir, file);
  const safe = clamp(region, width, height);
  if (safe.width < 8 || safe.height < 8) {
    console.warn('Skip', file, safe);
    continue;
  }
  await sharp(src).extract(safe).png().toFile(dest);
  console.log('Wrote', file, safe);
}
