import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import { DAY, DEFAULTS, NINE, norm, type Ephemeris } from '@/engine/types';
import { createEngine, sign, varga, VARGAS } from '@/engine/vedic';

// The new rules are fed the old app's own positions, so any difference is a rule change and not better astronomy.
const require = createRequire(import.meta.url), A = require('../../legacy/src/astro.js'), G = require('../../legacy/src/guide.js'), L = require('../../legacy/src/live.js'), X = require('../../legacy/src/extra.js');
const old: Ephemeris = { id: 'astronomy', label: 'legacy', version: '0', accuracy: '', body: (ms, n) => ({ lon: A.tropical(ms)[n] ?? A.outer(ms, false)[n], lat: 0, speed: A.retrograde(ms, n) ? -1 : 1 }), helio: () => ({ lon: 0, lat: 0, r: 1 }), ayanamsa: (ms) => A.ayanamsa(ms), ascendant: (ms, la, lo) => A.ascendant(ms, la, lo, false), placidus: () => null, sun: (ms, la, lo, ev) => { const d = new Date(ms + 5.5 * 3600000); const t = A.sunTimes(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), la, lo, 5.5); return ev === 'rise' ? t.rise : ev === 'set' ? t.set : t.noon; } };
const place = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' };

it('gives the same charts, transits and day readings as the first app', () => {
  const e = createEngine(old, DEFAULTS); let days = 0;
  for (let k = 0; k < 12; k++) {
    const date = `${1962 + k * 4}-0${(k % 9) + 1}-1${k % 9}`, time = `${String((k * 5) % 24).padStart(2, '0')}:20`, ms = Date.parse(`${date}T${time}:00+05:30`), p = A.positions(ms);
    const on = { ms, p, moon: p.Moon, asc: A.ascendant(ms, place.lat, place.lon), dasha: A.dasha(p.Moon, ms) }, av = G.ashtakavarga(on), n = e.natal({ name: 'x', date, time, certainty: 'exact', place });
    expect(n.ms).toBe(ms); expect(n.sav).toEqual(av.sav); expect(n.dasha.map((d) => [d.lord, Math.round(d.start / 1000)])).toEqual(on.dasha.map((d: { lord: string; start: number }) => [d.lord, Math.round(d.start / 1000)]));
    for (const { n: v } of VARGAS) for (const q of NINE) expect(varga(v, p[q])).toBe(L.varga(v, p[q]));
    expect(e.karakas(n).map((x) => x.id)).toEqual(L.karakas(p).map((x: string[]) => x[0])); expect(e.yogini(n).map((x) => x.name)).toEqual(X.yogini(p.Moon, ms).map((x: { name: string }) => x.name));
    for (let i = 0; i < 12; i++) {
      const day = new Date(Date.UTC(2026, 11, 27) + i * 23 * DAY).toISOString().slice(0, 10), noon = Date.parse(`${day}T12:00:00+05:30`), a = e.reading(n, day, place), b = G.day(on, av, noon, 5.5); days++;
      expect([a.score, a.areas]).toEqual([b.score, b.areas]); expect(a.factors.map((f) => f.pts)).toEqual(b.factors.map((f: { pts: number }) => f.pts)); expect([a.panchang.tithi.name, a.panchang.yoga.name, a.panchang.karana.name, a.panchang.nakshatra.name]).toEqual([b.panchang.tithi, b.panchang.yoga, b.panchang.karana, b.panchang.nakshatra]);
      const t = e.transits(n, noon), o = L.read(on, av, noon); expect(t.map((x) => [x.house, x.looks, x.role])).toEqual(o.map((x: { house: number; looks: number[]; role: string }) => [x.house, x.looks, x.role]));
    }
  }
  expect(days).toBe(144); expect(sign(norm(-1))).toBe(11);
});
