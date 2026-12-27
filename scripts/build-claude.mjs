// One self-contained page for claude.ai: dist/claude/index.html. No request leaves the page except the font stylesheet.
import { build } from 'esbuild'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import sharp from 'sharp';
const root = resolve(import.meta.dirname, '..'), at = (p) => resolve(root, p), shim = at('src/claude/shims.tsx'), eph = at('node_modules/swisseph-wasm/wasm');
const plugin = { name: 'astra', setup(b) {
  b.onResolve({ filter: /^next\/(link|navigation|image)$/ }, (a) => ({ path: a.path, namespace: 'next' }));
  b.onLoad({ filter: /.*/, namespace: 'next' }, (a) => ({ resolveDir: root, contents: `export * from ${JSON.stringify(shim)}; export { ${a.path === 'next/image' ? 'Image' : 'Link'} as default } from ${JSON.stringify(shim)};` }));
  b.onResolve({ filter: /^@assets\// }, (a) => ({ path: at(`assets/astra/assets/${a.path.slice(8)}`) }));
  b.onLoad({ filter: /\.webp$/ }, async (a) => { const big = a.path.includes('background'), buf = await sharp(a.path).resize({ width: big ? 1400 : 420, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); return { contents: `export default { src: "data:image/webp;base64,${buf.toString('base64')}" };`, loader: 'js' }; });
  b.onResolve({ filter: /lib\/supabase$/ }, () => ({ path: 'none', namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const hosted = false; export const client = null; export const supabaseWire = null;' }));
  // The library normally downloads its two files. Here they are inside the page.
  b.onLoad({ filter: /swisseph-wasm\/src\/swisseph\.js$/ }, (a) => { let s = readFileSync(a.path, 'utf8'); const swap = (x, y) => { if (!s.includes(x)) throw new Error(`swisseph-wasm changed: ${x}`); s = s.replaceAll(x, y); };
    swap("new URL('../wasm/swisseph.wasm', import.meta.url)", "{ href: 'swisseph.wasm' }"); swap("new URL('../wasm/swisseph.data', import.meta.url)", "{ href: 'swisseph.data' }"); swap("response = await fetch(url, { credentials: 'same-origin' });", 'response = new Response(globalThis.astraFile(url.href));'); return { contents: s, loader: 'js' }; });
} };
const out = await build({ entryPoints: [at('src/claude/main.tsx')], bundle: true, write: false, minify: true, format: 'iife', target: 'es2022', jsx: 'automatic', tsconfig: at('tsconfig.json'), plugins: [plugin], external: ['node:*', 'module', 'fs', 'path', 'crypto', 'url'], define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_SUPABASE_URL': 'undefined', 'import.meta.url': '"about:blank"' }, logLevel: 'warning', legalComments: 'none' });
const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--'), css = (await build({ entryPoints: [at('src/app/globals.css')], bundle: true, write: false, minify: true, loader: { '.webp': 'dataurl' } })).outputFiles[0].text, b64 = (f) => readFileSync(`${eph}/${f}`).toString('base64');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Astra</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="claude:search" content="Astra: daily kundli, transits, dashas, sky map, life log, journal and guidance chat"><meta name="color-scheme" content="dark">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&family=Marcellus&family=Tiro+Devanagari+Hindi&display=swap">
<style>:root{--f-display:Marcellus;--f-body:"Hanken Grotesk";--f-hindi:"Tiro Devanagari Hindi"}${css}</style></head>
<body><div id="astra"></div>
<!-- Astra is free software, AGPL-3.0-or-later. Swiss Ephemeris (c) Astrodienst AG, AGPL. swisseph-wasm, AGPL. three.js, React, zod, Astronomy Engine, MIT. -->
<script type="text/plain" id="swisseph.wasm">${b64('swisseph.wasm')}</script><script type="text/plain" id="swisseph.data">${b64('swisseph.data')}</script>
<script>globalThis.astraFile=function(n){var e=document.getElementById(n),s=atob(e.textContent),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);e.remove();return b}</script>
<script>${js}</script></body></html>`;
mkdirSync(at('dist/claude'), { recursive: true }); writeFileSync(at('dist/claude/index.html'), html); console.log('dist/claude/index.html', (html.length / 1e6).toFixed(2), 'MB, app code', (js.length / 1e6).toFixed(2), 'MB');
if (html.length > 16e6) throw new Error('Over the 16 MB page limit');
