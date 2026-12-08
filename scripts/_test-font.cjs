const sharp = require('sharp');
const path = require('path');
const fontBold = 'C:/Users/piohi/AppData/Local/Temp/opencode/kutwa-assets/tajawal/tajawal-v12-arabic_latin-700.ttf';
(async () => {
  const text = await sharp({
    text: {
      text: '<span foreground="#F5EFE6">نبني موقعك،</span>\n<span foreground="#5EEAD4">خطوة بخطوة.</span>',
      font: 'Tajawal Bold',
      fontfile: fontBold,
      width: 900,
      height: 260,
      align: 'right',
      rgba: true,
      spacing: 20,
    },
  }).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#0B2545' } })
    .composite([{ input: text, left: 150, top: 200 }])
    .png()
    .toFile('C:/Users/piohi/AppData/Local/Temp/opencode/kutwa-assets/test-ar.png');
  console.log('ok');
})();
