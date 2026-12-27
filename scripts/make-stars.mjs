// Makes src/lib/stars.json and src/art/stars.webp from the open star data of d3-celestial 0.7.35 (BSD-3-Clause, Olaf Frohn; stars from the Hipparcos catalogue).
// Usage: node scripts/make-stars.mjs <unpacked d3-celestial>/data      (npm pack d3-celestial@0.7.35)
import { readFileSync, writeFileSync } from 'node:fs'; import sharp from 'sharp';
const dir = process.argv[2], load = (f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')), rad = Math.PI / 180, eps = 23.4392911 * rad, r2 = (x) => Math.round(x * 100) / 100;
/** Right ascension and declination, J2000, to ecliptic longitude and latitude, J2000. */
const ecl = ([ra, de]) => { const a = ra * rad, d = de * rad; return [r2(((Math.atan2(Math.sin(a) * Math.cos(eps) + Math.tan(d) * Math.sin(eps), Math.cos(a)) / rad) + 360) % 360), r2(Math.asin(Math.sin(d) * Math.cos(eps) - Math.cos(d) * Math.sin(eps) * Math.sin(a)) / rad)]; };
const raw = load('stars.6.json').features, names = load('starnames.json'), lines = load('constellations.lines.json').features, IDS = ['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Sgr', 'Cap', 'Aqr', 'Psc'];
const stars = raw.map((s) => [...ecl(s.geometry.coordinates), s.properties.mag]).filter(([, b, m]) => Math.abs(b) < 38 && m <= 5.3);
const figures = IDS.map((id) => { const named = raw.filter((s) => names[s.id]?.c === id && names[s.id].name).sort((a, b) => a.properties.mag - b.properties.mag)[0]; return { lines: lines.find((l) => l.id === id).geometry.coordinates.map((l) => l.map(ecl)), star: named ? [names[named.id].name, ...ecl(named.geometry.coordinates)] : null }; });
writeFileSync('src/lib/stars.json', JSON.stringify({ stars, figures })); console.log(stars.length, 'stars', figures.map((f) => f.star?.[0]).join(', '));
// Background: the real sky around Orion and Taurus, RA 30 to 130, declination -45 to 55, one star per dot.
const W = 1400, dots = raw.map((s) => { const [ra, de] = s.geometry.coordinates, x = ((130 - ra) / 100) * W, y = ((55 - de) / 100) * W, m = s.properties.mag, bv = +s.properties.bv; return x < 0 || x > W || y < 0 || y > W ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + Math.max(0, 5.6 - m) * 0.3).toFixed(2)}" fill="${bv > 1 ? '#ffd9b0' : bv < 0.1 ? '#cfe0ff' : '#ffffff'}" opacity="${Math.min(0.75, 0.22 + (6 - m) * 0.12).toFixed(2)}"/>`; }).join('');
const b = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}">${dots}</svg>`)).webp({ quality: 80 }).toFile('src/art/stars.webp'); console.log('background', b.size, 'bytes');
