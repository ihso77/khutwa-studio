// Apply the saved language before paint to avoid a direction flash.
// Kept as an external file so a strict CSP can use script-src 'self'.
try {
  if (localStorage.getItem('kutwa_lang') === 'en') {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  }
} catch (error) {
  // Storage can be blocked; Arabic remains the default.
}
