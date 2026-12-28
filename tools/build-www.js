// Copies the game into www/ for the App Store build, leaving out what only the website needs.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['config.js', 'privacy.html', 'favicon.png', 'icon-192.png', 'icon-512.png', 'assets', 'js']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<link rel="manifest"[^>]*>\n/, '');
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('www/ is ready');
