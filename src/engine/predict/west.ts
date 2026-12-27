import type { BodyName } from '../types';
import { DAY, keep, LORD, norm, sign, type Ctx, type Topic } from './core';
/** Tropical birth chart. The natal chart in the app is sidereal, so the shift is added back. */
export const trop = (c: Ctx) => keep(c, 'trop', () => { const { n } = c, a = n.ayanamsa, p = Object.fromEntries([...Object.values(n.planets), ...n.outer].map((x) => [x.id, norm(x.lon + a)])) as Record<string, number>; p.Pluto = c.e.eph.body(n.ms, 'Pluto', c.e.settings.node).lon; const asc = n.asc === null ? null : norm(n.asc + a), cusps = asc === null ? null : c.e.eph.placidus(n.ms, n.birth.place.lat, n.birth.place.lon); return { p, asc, cusps, mc: cusps?.[9] ?? null }; });
/** Houses by whole sign for the old methods. Career 10, partner 7 and so on follow the same meanings in Ptolemy and Valens; learning and travel share the 9th. */
export const WHOUSE: Record<Topic, number[]> = { career: [10], money: [2, 8], partner: [7], learning: [9, 3], home: [4], travel: [9, 3], family: [5], inner: [12, 9] };
export const apart = (a: number, b: number) => Math.abs(norm(a - b + 180) - 180);
export const ASPECT: [number, string, -1 | 0 | 1][] = [[0, 'joins', 0], [60, 'sextile', 1], [90, 'square', -1], [120, 'trine', 1], [180, 'opposite', -1]];
export const NATURE: Record<string, -1 | 0 | 1> = { Jupiter: 1, Venus: 1, Saturn: -1, Mars: -1 };
export const dayBirth = (c: Ctx) => { const t = trop(c), h = Math.floor(norm(t.p.Sun - t.asc!) / 30) + 1; return h >= 7; };
/** Lots of Fortune and Spirit, Valens 2.3 and 2.19: from Sun to Moon by day, the other way round by night. */
export const lots = (c: Ctx) => { const t = trop(c), d = t.p.Moon - t.p.Sun, day = dayBirth(c); return { fortune: norm(t.asc! + (day ? d : -d)), spirit: norm(t.asc! + (day ? -d : d)) }; };
export const YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
/** Zodiacal releasing, Valens 4.4 to 4.10: years by sign, months inside them, and a jump to the opposite sign when a long period outlasts one full round. Years of 360 days. */
export function releasing(from: number, birth: number, until: number) {
  const out: { sign: number; start: number; end: number; subs: { sign: number; start: number; end: number }[] }[] = []; let s = sign(from), t = birth;
  while (t < until) { const end = t + YEARS[s] * 360 * DAY, subs: { sign: number; start: number; end: number }[] = []; let q = s, u = t, k = 0; while (u < end - 1) { const e = Math.min(end, u + YEARS[q] * 30 * DAY); subs.push({ sign: q, start: u, end: e }); u = e; k++; q = k === 12 ? (s + 6) % 12 : (q + 1) % 12; } out.push({ sign: s, start: t, end, subs }); t = end; s = (s + 1) % 12; } return out;
}
/** Moment the Sun comes back to its birth place, near the n-th birthday. Sidereal for the Indian year, tropical for the Western one. */
export const sunReturn = (c: Ctx, age: number, sidereal: boolean) => keep(c, `ret${sidereal}${age}`, () => {
  const e = c.e, lon = (t: number) => norm(e.eph.body(t, 'Sun', e.settings.node).lon - (sidereal ? e.eph.ayanamsa(t, e.settings.ayanamsa) : 0)), goal = sidereal ? c.n.planets.Sun.lon : trop(c).p.Sun; let t = c.n.ms + age * (sidereal ? 365.25636 : 365.2422) * DAY; for (let i = 0; i < 8; i++) { const off = norm(lon(t) - goal + 180) - 180; t -= (off / 0.98565) * DAY; if (Math.abs(off) < 1e-7) break; } return Math.round(t);
});
/** Spans when a slow planet stands within `orb` of a point by a main aspect. Samples are shared through the memo, so many points cost little. */
export function hits(c: Ctx, body: BodyName, points: { lon: number; name: string }[], from: number, to: number, orb: number): { from: number; to: number; tone: -1 | 0 | 1; text: string }[] {
  const step = body === 'Jupiter' ? 2 * DAY : 4 * DAY, a = Math.floor(from / step), out: { from: number; to: number; tone: -1 | 0 | 1; text: string }[] = [], at = (k: number) => keep(c, `${body}${k}`, () => c.e.eph.body(k * step, body, c.e.settings.node).lon), b = Math.ceil(to / step);
  for (const p of points) for (const [deg, name, tone] of ASPECT) { let s: number | null = null; for (let k = a; k <= b + 1; k++) { const on = k <= b && Math.abs(apart(at(k), p.lon) - deg) <= orb; if (on && s === null) s = k; if (!on && s !== null) { out.push({ from: Math.max(from, s * step), to: Math.min(to, k * step), tone: tone || NATURE[body] || 0, text: `${body} ${name} ${p.name}` }); s = null; } } } return out.filter((x) => x.to > x.from);
}
export const ruler = (s: number) => LORD[s] as BodyName;
