// Checks the added systems. Run: node test-extra.js "2000-01-01T12:00" 5.5 lat lon
// Prints values to compare by hand with a printed kundli, so no birth details are stored here.
const A = require('./src/astro.js'), X = require('./src/extra.js');
const [, , when, tz, lat, lon] = process.argv; if (!lon) { console.log('usage: node test-extra.js <local time> <tz> <lat> <lon>'); process.exit(1); }
const ms = Date.parse(when + ':00Z') - tz * 3600000, p = A.positions(ms), f = t => new Date(t).toISOString().slice(0, 10);
console.log('Yogini', X.yogini(p.Moon, ms).slice(0, 8).map(d => `${d.name} to ${f(d.end)}`).join(', '));
console.log('Sade Sati', X.sadeSati(p.Moon, Date.UTC(2019, 0, 1), Date.UTC(2029, 0, 1)).map(d => `${d.phase} ${f(d.start)}..${f(d.end)}`).join(', '));
console.log(X.doshas({ p, asc: A.ascendant(ms, +lat, +lon) }).map(d => d[0] + ': ' + d[1]).join('\n'));
console.log('Uranus, Neptune (tropical and sidereal)', A.outer(ms, false), A.outer(ms));
