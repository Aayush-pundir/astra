// Compares src/astro.js with NASA JPL Horizons apparent ecliptic longitudes.
// Usage: node test-accuracy.js <folder with 10.txt 301.txt ... saved from the Horizons API, quantity 31>
const fs = require('fs'), A = require('./src/astro.js'), dir = process.argv[2];
const M = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
for (const [id, name] of [[10,'Sun'],[301,'Moon'],[199,'Mercury'],[299,'Venus'],[499,'Mars'],[599,'Jupiter'],[699,'Saturn']]) {
  const t = fs.readFileSync(`${dir}/${id}.txt`, 'utf8').split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');
  const e = t.map(l => { const c = l.split(',').map(s => s.trim()), [y, m, d, h, mi] = c[0].split(/[-: ]/); return Math.abs(((A.tropical(Date.UTC(+y, M[m], +d, +h, +mi))[name] - +c[3] + 540) % 360) - 180) * 60; });
  console.log(name.padEnd(8), `${e.length} dates`, 'mean', (e.reduce((a, b) => a + b) / e.length).toFixed(2), 'max', Math.max(...e).toFixed(2), 'arcmin');
}
