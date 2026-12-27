import { Body, Equator, Horizon, Observer } from 'astronomy-engine';
import { expect, it } from 'vitest';
import { loadEphemeris } from '@/engine';
import { SEEN, heading, horizon, wayOf } from '@/engine/horizon';
it('agrees with a separate library on where to look, to a tenth of a degree', async () => {
  const eph = await loadEphemeris(); let worst = 0;
  for (const [lat, lon] of [[26.9, 75.8], [-33.9, 151.2], [51.5, -0.1], [64.1, -21.9]]) for (let k = 0; k < 24; k++) { const ms = Date.UTC(1990 + k * 2, k % 12, 1 + k, k), all = horizon(eph, ms, { lat, lon }), o = new Observer(lat, lon, 0); for (const n of SEEN) { const q = Equator(Body[n], new Date(ms), o, true, true), h = Horizon(new Date(ms), o, q.ra, q.dec), s = all[n], r = Math.PI / 180, far = Math.acos(Math.min(1, Math.sin(s.alt * r) * Math.sin(h.altitude * r) + Math.cos(s.alt * r) * Math.cos(h.altitude * r) * Math.cos((s.az - h.azimuth) * r))) / r; worst = Math.max(worst, far); } }
  expect(worst).toBeLessThan(0.1);
});
it('reads the heading of both kinds of phone, and gives none when the angle has no north', () => {
  expect(heading({ alpha: 10, webkitCompassHeading: 90 })).toBe(90); expect(heading({ alpha: 270, absolute: true })).toBe(90); expect(heading({ alpha: 270, absolute: true }, 90)).toBe(180); expect(heading({ alpha: 270, absolute: false })).toBeNull(); expect(wayOf(359)).toBe('North'); expect(wayOf(46)).toBe('North-east');
});
