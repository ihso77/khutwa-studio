const sharp = require('sharp');
const fontBold = 'C:/Users/piohi/AppData/Local/Temp/opencode/kutwa-assets/tajawal/tajawal-v12-arabic_latin-700.ttf';
(async () => {
  for (const spec of [
    { name: 'size82', font: 'Tajawal 82', height: undefined },
    { name: 'bold82', font: 'Tajawal Bold 82', height: undefined },
  ]) {
    const buf = await sharp({ text: {
      text: '<span foreground="#F5EFE6">نبني موقعك،</span>\n<span foreground="#5EEAD4">خطوة بخطوة.</span>',
      font: spec.font, fontfile: fontBold, width: 1040, align: 'center', rgba: true, spacing: 14,
    }}).png().toBuffer();
    const meta = await sharp(buf).metadata();
    console.log(spec.name, meta.width, meta.height);
    await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#0B2545' } })
      .composite([{ input: buf, left: 80, top: 220 }]).png()
      .toFile(`C:/Users/piohi/AppData/Local/Temp/opencode/kutwa-assets/test-${spec.name}.png`);
  }
})();
