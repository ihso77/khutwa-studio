#!/usr/bin/env node
// Prepare website-ready brand assets from the official Khutwa Studio logo.
//
// Source of truth: public/brand/khutwa-studio-logo.png
// (an unmodified copy of the attached "Khutwa Studio Logo.png", 2000x2000,
// lavender background). This script never redraws the artwork:
//   - the horizontal header/footer version only trims the empty lavender
//     padding around the artwork, then adds a small even padding back;
//   - favicon / Apple touch icon are plain resizes of the square source.
// Run: npm run prepare:brand

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const brandDir = join(root, 'public', 'brand');
const publicDir = join(root, 'public');
const source = join(brandDir, 'khutwa-studio-logo.png');

// Sample the corner pixel so the padding extension matches the image exactly.
async function sampleBackground() {
  const { data, info } = await sharp(source).raw().toBuffer({ resolveWithObject: true });
  const channels = info.channels;
  const [r, g, b] = [data[0], data[1], data[2]];
  void channels;
  const hex = [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  return `#${hex}`;
}

async function main() {
  const background = await sampleBackground();

  // Trim only the uniform lavender canvas, render at 2x, then pad evenly.
  const trimmed = await sharp(source)
    .trim({ threshold: 12 })
    .resize({ width: 1600 })
    .toBuffer();
  const meta = await sharp(trimmed).metadata();
  const padY = Math.round((meta.height ?? 0) * 0.12);
  const padX = Math.round((meta.width ?? 0) * 0.03);

  const horizontal = await sharp(trimmed)
    .extend({ top: padY, bottom: padY, left: padX, right: padX, background })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const hMeta = await sharp(horizontal).metadata();

  for (const width of [480, 960]) {
    const out = join(brandDir, `khutwa-studio-logo-${width}.png`);
    await sharp(horizontal).resize(width).png({ compressionLevel: 9 }).toFile(out);
    console.log(`Generated ${out} (${width}x${Math.round((width * (hMeta.height ?? 0)) / (hMeta.width ?? 1))})`);
  }

  // Square source resized as-is for favicon / touch icon (no symbol invented).
  await sharp(source).resize(64, 64).png().toFile(join(publicDir, 'favicon.png'));
  console.log('Generated public/favicon.png (64x64)');
  await sharp(source).resize(180, 180).png().toFile(join(publicDir, 'apple-touch-icon.png'));
  console.log('Generated public/apple-touch-icon.png (180x180)');
  console.log(`Horizontal master: ${hMeta.width}x${hMeta.height}, background ${background}`);
}

await main();
