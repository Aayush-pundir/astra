import * as fc from 'fast-check';
import SwissEph from 'swisseph-wasm';
import { beforeAll, describe, expect, it } from 'vitest';
import horizons from '../fixtures/horizons.json';
import { astronomy } from '@/engine/astronomy';
import { swiss } from '@/engine/swiss';
import { toUtc } from '@/engine/time';
import { DAY, DEFAULTS, NINE, norm, type Birth, type BodyName, type Ephemeris } from '@/engine/types';
import { NeedsChoice, VARGAS, createEngine, sign, split, varga, vimshottari, type Engine } from '@/engine/vedic';

const gap = (a: number, b: number) => Math.abs(norm(a - b + 180) - 180) * 3600; // arcseconds
const JAIPUR = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' };
const birth = (o: Partial<Birth> = {}): Birth => ({ name: 'Invented', date: '1990-01-01', time: '10:00', certainty: 'exact', place: JAIPUR, ...o });
let sw: Ephemeris, ae: Ephemeris, e: Engine, raw: SwissEph;
beforeAll(async () => { sw = await swiss(); ae = astronomy(); e = createEngine(sw, DEFAULTS); raw = new SwissEph(); await raw.initSwissEph(); });
const report: string[] = [];

describe('positions against JPL Horizons, 1900 to 2100, 223 dates each', () => {
  const ID: Record<string, number> = { Sun: 0, Moon: 1, Mercury: 2, Venus: 3, Mars: 4, Jupiter: 5, Saturn: 6, Uranus: 7, Neptune: 8 };
  for (const [name, rows] of Object.entries(horizons.rows as unknown as Record<string, number[][]>)) it(name, () => {
    const d = rows.map(([jd, lon]) => gap(raw.calc_ex(jd, ID[name], 2 | 256).xx[0], lon)), max = Math.max(...d);
    report.push(`${name} mean ${(d.reduce((a, b) => a + b) / d.length).toFixed(3)}" max ${max.toFixed(3)}"`);
    expect(rows.length).toBeGreaterThanOrEqual(200); expect(max).toBeLessThan(name === 'Moon' ? 2 : 1);
    if (name === 'Neptune') console.log(report.join('\n'));
  });
});
describe('second method (Astronomy Engine) agrees', () => {
  const dates = Array.from({ length: 120 }, (_, i) => Date.UTC(1930, 0, 1) + i * 397.3 * DAY);
  it('bodies within 2 arcminutes', () => { let worst = 0; for (const t of dates) for (const b of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Rahu', 'Ketu'] as BodyName[]) worst = Math.max(worst, gap(sw.body(t, b, 'mean').lon, ae.body(t, b, 'mean').lon)); console.log('worst body', worst.toFixed(1) + '"'); expect(worst).toBeLessThan(120); });
  it('ayanamsas within 1 arcsecond', () => { for (const t of dates) for (const m of ['lahiri', 'raman', 'krishnamurti'] as const) expect(gap(sw.ayanamsa(t, m), ae.ayanamsa(t, m))).toBeLessThan(1); });
  it('ascendant within 1 arcminute, both hemispheres', () => { for (const t of dates) for (const [la, lo] of [[28.6, 77.2], [-33.9, 151.2], [59.9, 10.7], [0, 0]]) expect(gap(sw.ascendant(t, la, lo), ae.ascendant(t, la, lo))).toBeLessThan(60); });
  it('sunrise and sunset within 90 seconds', () => { for (const t of dates.slice(0, 40)) for (const ev of ['rise', 'set'] as const) expect(Math.abs(sw.sun(t, 28.6, 77.2, ev)! - ae.sun(t, 28.6, 77.2, ev)!)).toBeLessThan(90000); });
});
it('Lahiri matches the official definition: 23°15′00″ on 21 March 1956', () => { expect(Math.abs(sw.ayanamsa(Date.UTC(1956, 2, 21), 'lahiri') * 3600 - 83700)).toBeLessThan(2); });

describe('local time to UTC', () => {
  const utc = (d: string, t: string, z: string) => { const r = toUtc(d, t, z); return r.kind === 'ok' ? new Date(r.ms).toISOString().slice(0, 16) : r.kind; };
  it.each([
    ['1990-01-01', '10:00', 'Asia/Kolkata', '1990-01-01T04:30'], ['1943-06-01', '12:00', 'Asia/Kolkata', '1943-06-01T05:30'], ['1942-07-01', '12:00', 'Asia/Kolkata', '1942-07-01T06:30'],
    ['1975-01-15', '09:00', 'Asia/Kathmandu', '1975-01-15T03:30'], ['1995-01-15', '09:00', 'Asia/Kathmandu', '1995-01-15T03:15'],
    ['1970-06-01', '12:00', 'Europe/London', '1970-06-01T11:00'], ['1970-01-01', '12:00', 'Europe/London', '1970-01-01T11:00'], ['2021-10-31', '01:30', 'Europe/London', 'twice'], ['2021-03-28', '01:30', 'Europe/London', 'never'],
    ['2011-12-30', '12:00', 'Pacific/Apia', 'never'], ['2000-02-29', '23:59', 'America/New_York', '2000-03-01T04:59'],
  ])('%s %s %s', (d, t, z, want) => expect(utc(d, t, z)).toBe(want));
  it('asks when a birth time happened twice, and honours the answer', () => {
    const b = birth({ date: '2021-10-31', time: '01:30', place: { name: 'London', lat: 51.5, lon: -0.1, zone: 'Europe/London' } });
    expect(() => e.natal(b)).toThrow(NeedsChoice); expect(e.natal({ ...b, fold: 1 }).ms - e.natal({ ...b, fold: 0 }).ms).toBe(3600000);
  });
});

describe('rules', () => {
  it('vargas always give a sign, and D1 is the sign itself', () => fc.assert(fc.property(fc.double({ min: 0, max: 359.999999, noNaN: true }), (lon) => { for (const { n } of VARGAS) { const s = varga(n, lon); expect(Number.isInteger(s) && s >= 0 && s < 12).toBe(true); } expect(varga(1, lon)).toBe(sign(lon)); })));
  it('navamsa equals counting 3°20′ steps from Aries', () => fc.assert(fc.property(fc.integer({ min: 0, max: 107 }), (k) => { expect(varga(9, k * (10 / 3) + 1)).toBe(k % 12); })));
  it('dasha periods join with no gap and add to 120 years', () => fc.assert(fc.property(fc.double({ min: 0, max: 359.99, noNaN: true }), (moon) => {
    const d = vimshottari(moon, 0, 365.25); for (let i = 1; i < d.length; i++) expect(d[i].start).toBe(d[i - 1].end);
    expect((d[8].end - d[0].start) / DAY / 365.25).toBeCloseTo(120, 6); for (const m of d) { expect(m.subs[0].start).toBe(m.start); expect(m.subs[8].end).toBe(m.end); expect(m.subs[0].lord).toBe(m.lord); expect(split(m.subs[3])[8].end).toBe(m.subs[3].end); } expect(d[0].start).toBeLessThanOrEqual(0); expect(d[0].end).toBeGreaterThan(0);
  })));
  it('ashtakavarga totals 337 in every chart', () => { for (let i = 0; i < 60; i++) expect(e.natal(birth({ date: `${1950 + i}-0${(i % 9) + 1}-1${i % 9}` })).sav!.reduce((a, b) => a + b)).toBe(337); });
  it('unknown time hides lagna, houses and ashtakavarga and gives the Moon range', () => { const n = e.natal(birth({ time: null, certainty: 'unknown' })); expect([n.asc, n.bav, n.sav]).toEqual([null, null, null]); expect(norm(n.range!.late - n.range!.early)).toBeGreaterThan(11); expect(e.reading(n, '2026-12-27', JAIPUR).factors.length).toBeGreaterThan(5); expect(e.transits(n, 0)[0].why).toContain('from the Moon'); });
  it('retrograde flips at Mercury station, and nodes run backward', () => { const p = e.positions(Date.UTC(2026, 1, 15)); expect(p.Mercury.retro).toBe(false); expect(e.positions(Date.UTC(2026, 2, 10)).Mercury.retro).toBe(true); expect(p.Rahu.retro && p.Ketu.retro).toBe(true); expect(norm(p.Rahu.lon - p.Ketu.lon)).toBeCloseTo(180, 9); });
  it('polar places say so instead of guessing', () => { const T = { name: 'Tromso', lat: 69.65, lon: 18.96, zone: 'Europe/Oslo' }; expect(e.dayTimes('2026-06-21', T)).toBeNull(); expect(e.kp(Date.UTC(2026, 5, 21), T).cusps).toBeNull(); expect(e.panchang(Date.UTC(2026, 5, 21), T).tithi.n).toBeGreaterThan(0); });
  it('is deterministic', () => { const n = e.natal(birth()); expect(JSON.stringify(e.reading(n, '2026-12-27', JAIPUR))).toBe(JSON.stringify(createEngine(sw, DEFAULTS).reading(n, '2026-12-27', JAIPUR))); });
});

describe('panchang', () => {
  it('each limb ends when the next begins, on both methods within 2 minutes', () => {
    const f = createEngine(ae, DEFAULTS);
    for (let i = 0; i < 12; i++) { const t = Date.UTC(2026, i, 9, 3), a = e.panchang(t, JAIPUR), b = f.panchang(t, JAIPUR);
      for (const k of ['tithi', 'nakshatra', 'yoga', 'karana'] as const) { expect(a[k].name).toBe(b[k].name); expect(Math.abs(a[k].until - b[k].until)).toBeLessThan(120000); expect(e.panchang(a[k].until + 1000, JAIPUR)[k].name).not.toBe(a[k].name); expect(e.panchang(a[k].until - 1000, JAIPUR)[k].name).toBe(a[k].name); } } });
  it('the weekday turns at sunrise', () => { const d = e.dayTimes('2026-12-27', JAIPUR)!; expect(e.panchang(d.rise - 60000, JAIPUR).dayLord).toBe('Saturn'); expect(e.panchang(d.rise + 60000, JAIPUR).dayLord).toBe('Sun'); expect(d.horas[0].lord).toBe('Sun'); expect(d.horas[24 - 1].end).toBeGreaterThan(d.set); });
});
it('sign changes are found to the minute, forward and backward', () => { const x = e.ingresses(Date.UTC(2027, 0, 1), Date.UTC(2028, 0, 1)); for (const i of x) { expect(e.positions(i.ms + 60000)[i.id].sign).toBe(i.to); expect(e.positions(i.ms - 60000)[i.id].sign).toBe(i.from); } expect(x.filter((i) => i.id === 'Sun')).toHaveLength(12); expect(NINE).toHaveLength(9); });
