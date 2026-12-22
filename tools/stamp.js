// Puts a content hash on every local script and stylesheet link in index.html
// (js/app.js?v=1a2b3c4d), so a browser never pairs a new page with old cached
// files. Run "npm run stamp" after changing anything in js/ or css/.
// "node tools/stamp.js --check" only reports, and fails if a stamp is stale.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const file = path.join(ROOT, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const stamped = html.replace(/((?:src|href)=")((?:js|css)\/[^"?]+)(?:\?v=[0-9a-f]+)?"/g, (m, attr, rel) => {
  const hash = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 8);
  return `${attr}${rel}?v=${hash}"`;
});

const stale = stamped !== html;
if (process.argv.includes('--check')) {
  if (stale) { console.error('index.html has old version stamps. Run: npm run stamp'); process.exit(1); }
} else if (stale) fs.writeFileSync(file, stamped);
