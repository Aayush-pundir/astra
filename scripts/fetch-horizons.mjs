// Reference data from the public JPL Horizons API. TT is used so that guesses about future Earth rotation do not enter the comparison.
import { writeFileSync } from 'node:fs';
const BODIES = { Sun: '10', Moon: '301', Mercury: '199', Venus: '299', Mars: '499', Jupiter: '599', Saturn: '699', Uranus: '799', Neptune: '899' }, out = {};
for (const [name, id] of Object.entries(BODIES)) {
  const q = new URLSearchParams({ format: 'text', COMMAND: `'${id}'`, OBJ_DATA: 'NO', MAKE_EPHEM: 'YES', EPHEM_TYPE: 'OBSERVER', CENTER: "'500@399'", START_TIME: "'JD 2415020.5'", STOP_TIME: "'JD 2488070.5'", STEP_SIZE: "'329 d'", TIME_TYPE: 'TT', QUANTITIES: "'31'", CSV_FORMAT: 'YES', CAL_FORMAT: 'JD' });
  const t = await (await fetch('https://ssd.jpl.nasa.gov/api/horizons.api?' + q)).text(), a = t.indexOf('$$SOE'), b = t.indexOf('$$EOE');
  if (a < 0) { console.error(name, t.slice(0, 600)); process.exit(1); }
  out[name] = t.slice(a + 5, b).trim().split('\n').map((l) => { const c = l.split(',').map((x) => x.trim()); return [+c[0], +c[3], +c[4]]; });
  console.log(name, out[name].length, out[name][0]); await new Promise((r) => setTimeout(r, 1200));
}
writeFileSync('tests/fixtures/horizons.json', JSON.stringify({ source: 'JPL Horizons, geocentric apparent ecliptic longitude and latitude of date (quantity 31), TT', fetched: new Date().toISOString().slice(0, 10), rows: out }));
