#!/usr/bin/env node
// Generate the social preview images and Apple touch icon.
// Fonts: Tajawal + Inter (SIL Open Font License, files in scripts/assets/fonts).
// Run: npm run generate:og

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fonts = join(root, 'scripts', 'assets', 'fonts');
const publicDir = join(root, 'public');

const WIDTH = 1200;
const HEIGHT = 630;

// Khutwa Studio brand palette (from the official logo artwork):
// navy #1B1B5E, step teal #34799B, lavender #D8C6EC, white.
const colors = {
  navy: '#1B1B5E',
  sand: '#FFFFFF',
  teal: '#9BC5D6',
  muted: '#C5DEE8',
  tealDeep: '#34799B',
};

async function renderText({
  markup,
  family,
  size,
  fontFile,
  width = 1040,
  align = 'center',
  spacing = 0,
}) {
  const buffer = await sharp({
    text: {
      text: markup,
      font: `${family} ${size}`,
      fontfile: join(fonts, fontFile),
      width,
      align,
      rgba: true,
      spacing,
    },
  })
    .png()
    .toBuffer();

  const meta = await sharp(buffer).metadata();
  return { buffer, width: meta.width ?? width, height: meta.height ?? 0 };
}

function centeredLeft(width) {
  return Math.round((WIDTH - width) / 2);
}

function backgroundSvg() {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
      <defs>
        <radialGradient id="tealGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#34799B" stop-opacity="0.62"/>
          <stop offset="1" stop-color="#34799B" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="sandGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#D8C6EC" stop-opacity="0.16"/>
          <stop offset="1" stop-color="#D8C6EC" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="mark" x1="12" y1="46" x2="47" y2="10" gradientUnits="userSpaceOnUse">
          <stop stop-color="#34799B"/>
          <stop offset="1" stop-color="#6BA8C0"/>
        </linearGradient>
        <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r="1.4" fill="#FFFFFF" opacity="0.055"/>
        </pattern>
      </defs>

      <rect width="${WIDTH}" height="${HEIGHT}" fill="${colors.navy}"/>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#dots)"/>
      <circle cx="1030" cy="48" r="390" fill="url(#tealGlow)"/>
      <circle cx="120" cy="610" r="360" fill="url(#sandGlow)"/>

      <g opacity="0.16" fill="#9BC5D6">
        <rect x="948" y="466" width="40" height="124" rx="12"/>
        <rect x="1002" y="424" width="40" height="166" rx="12"/>
        <rect x="1056" y="382" width="40" height="208" rx="12"/>
      </g>

      <rect x="28.5" y="28.5" width="${WIDTH - 57}" height="${HEIGHT - 57}" rx="28"
        fill="none" stroke="#FFFFFF" stroke-opacity="0.13"/>

      <g transform="translate(572 56) scale(0.875)">
        <rect width="64" height="64" rx="17" fill="#FFFFFF" fill-opacity="0.07"
          stroke="#FFFFFF" stroke-opacity="0.15"/>
        <rect x="14" y="38" width="10" height="12" rx="3" fill="url(#mark)"/>
        <rect x="27" y="29" width="10" height="21" rx="3" fill="url(#mark)" opacity="0.85"/>
        <rect x="40" y="19" width="10" height="31" rx="3" fill="url(#mark)" opacity="0.7"/>
        <path d="M14 25h22" stroke="#D8C6EC" stroke-width="4" stroke-linecap="round" opacity="0.9"/>
      </g>
    </svg>
  `);
}

async function composeVariant({ lang }) {
  const isArabic = lang === 'ar';
  const arabicBold = {
    family: 'Tajawal',
    fontFile: 'Tajawal-Bold.ttf',
  };
  const arabicRegular = {
    family: 'Tajawal',
    fontFile: 'Tajawal-Regular.ttf',
  };
  const interBold = { family: 'Inter', fontFile: 'Inter-Bold.ttf' };
  const interSemiBold = { family: 'Inter', fontFile: 'Inter-SemiBold.ttf' };
  const interRegular = { family: 'Inter', fontFile: 'Inter-Regular.ttf' };

  const layers = [];

  const brandName = await renderText({
    markup: isArabic
      ? `<span foreground="${colors.sand}">خطوة ستوديو</span>`
      : `<span foreground="${colors.sand}">Khutwa Studio</span>`,
    ...(isArabic ? arabicBold : interBold),
    size: 32,
    width: 900,
  });
  const brandNameTop = 126;
  layers.push({ input: brandName.buffer, left: centeredLeft(brandName.width), top: brandNameTop });

  const brandAlt = await renderText({
    markup: isArabic
      ? '<span foreground="#9BC5D6">K H U T W A   S T U D I O</span>'
      : '<span foreground="#9BC5D6">خطوة ستوديو</span>',
    ...(isArabic ? interSemiBold : arabicRegular),
    size: isArabic ? 14 : 20,
    width: 900,
  });
  const brandAltTop = brandNameTop + brandName.height + 2;
  layers.push({ input: brandAlt.buffer, left: centeredLeft(brandAlt.width), top: brandAltTop });

  const headline = await renderText({
    markup: isArabic
      ? `<span foreground="${colors.sand}">نبني موقعك،</span>\n<span foreground="${colors.teal}">خطوة بخطوة.</span>`
      : `<span foreground="${colors.sand}">We build your website,</span>\n<span foreground="${colors.teal}">step by step.</span>`,
    ...(isArabic ? arabicBold : interBold),
    size: isArabic ? 78 : 66,
    width: 1040,
    spacing: isArabic ? 12 : 8,
  });
  const headlineTop = 238;
  layers.push({ input: headline.buffer, left: centeredLeft(headline.width), top: headlineTop });

  const subline = await renderText({
    markup: isArabic
      ? `<span foreground="${colors.muted}">مواقع عربية وإنجليزية للأنشطة الصغيرة في عُمان والخليج.</span>`
      : `<span foreground="${colors.muted}">Bilingual websites for small businesses in Oman and the Gulf.</span>`,
    ...(isArabic ? arabicRegular : interRegular),
    size: isArabic ? 27 : 26,
    width: 1000,
  });
  const sublineTop = headlineTop + headline.height + 18;
  layers.push({ input: subline.buffer, left: centeredLeft(subline.width), top: sublineTop });

  const pill = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="344" height="58">
      <rect x="0.5" y="0.5" width="343" height="57" rx="28.5"
        fill="#34799B" fill-opacity="0.85" stroke="#9BC5D6" stroke-opacity="0.55"/>
    </svg>
  `);
  const pillLeft = centeredLeft(344);
  const pillTop = 520;
  layers.push({ input: pill, left: pillLeft, top: pillTop });

  const pillText = await renderText({
    markup: isArabic
      ? `<span foreground="${colors.sand}">اطلب عرض سعر</span>`
      : `<span foreground="${colors.sand}">Request a quote</span>`,
    ...(isArabic ? arabicBold : interSemiBold),
    size: isArabic ? 20 : 18,
    width: 320,
  });
  layers.push({
    input: pillText.buffer,
    left: centeredLeft(pillText.width),
    top: pillTop + Math.round((58 - pillText.height) / 2) - 1,
  });

  const output = join(publicDir, `og-image-${lang}.png`);
  await sharp(backgroundSvg())
    .composite(layers)
    .png({ compressionLevel: 9 })
    .toFile(output);

  return output;
}

async function generateTouchIcon() {
  // Derived from the official logo file as-is (no redrawn symbol):
  // see scripts/prepare-brand-assets.mjs for the horizontal header version.
  const logo = join(publicDir, 'brand', 'khutwa-studio-logo.png');
  await sharp(logo).resize(180, 180).png().toFile(join(publicDir, 'apple-touch-icon.png'));
  await sharp(logo).resize(64, 64).png().toFile(join(publicDir, 'favicon.png'));
}

const ar = await composeVariant({ lang: 'ar' });
const en = await composeVariant({ lang: 'en' });
await generateTouchIcon();

console.log(`Generated ${ar}`);
console.log(`Generated ${en}`);
console.log('Generated apple-touch-icon.png');
console.log('Generated favicon.png');
