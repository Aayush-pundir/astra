// Inlines the scripts in src/ into src/app.html and writes index.html. Run: node build.js
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const html = src('app.html').replace(/\/\*INLINE (\S+)\*\//g, (_, f) => src(f));
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
