import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { calibration } from '@/engine/predict/backtest';
import { ctx, sign } from '@/engine/predict/core';
import { PARTS } from '@/engine/predict/horary';
import { annual, METHODS } from '@/engine/predict/methods';
import { sensitivity, shifted } from '@/engine/predict/rectify';
import { complete, evidence, label, RULES, type System } from '@/engine/registry';
import { swiss } from '@/engine/swiss';
import { BAV, EXEMPT, GOOD, NATURE } from '@/engine/tables';
import { DAY, DEFAULTS, NINE, norm, SEVEN, type Birth } from '@/engine/types';
import { createEngine, DASHA, nak, pada, split, varga, vimshottari, type Engine } from '@/engine/vedic';

/** Invented, for tests only. */
const birth = (date: string, time = '06:30'): Birth => ({ name: '', date, time, certainty: 'exact', place: { name: 'Indore', lat: 22.7196, lon: 75.8577, zone: 'Asia/Kolkata' } });
let e: Engine; beforeAll(async () => { e = createEngine(await swiss(), DEFAULTS); });
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));

describe('the rule list', () => {
  it('gives every rule its own id, which names its system', () => { expect(new Set(RULES.map((r) => r.id)).size).toBe(RULES.length); for (const r of RULES) expect(r.id, r.id).toMatch(new RegExp(`^${r.system}\\.[a-z0-9.-]+$`)); });
  it('has a full citation or says uncited, and never half of one', () => { for (const r of RULES) { expect(r.status, r.id).toBe(complete(r.source) ? 'cited' : 'uncited'); if (r.source?.verse) expect(r.source.verse, r.id).toMatch(/^\d+(-\d+)?(, \d+(-\d+)?)*$/); if (r.also) expect(complete(r.also), r.id).toBe(true); if (r.source?.prose) expect(r.source.verse, r.id).toBeNull(); if (r.status === 'cited') expect(r.read || r.practice, r.id).not.toBe(''); if (!r.source) expect([r.read, r.practice !== ''], r.id).toEqual(['', true]); } });
  it('names code that exists', () => { for (const r of RULES) expect(readFileSync(r.code.file, 'utf8'), r.id).toMatch(new RegExp(`(const|function\\*?) ${r.code.fn}\\b`)); });
  it('covers each timing method once, under its own tradition', () => {
    const system: Record<string, System> = { Parashari: 'parashari', Jaimini: 'jaimini', KP: 'kp', Tajika: 'tajika', 'Western, traditional': 'western-traditional', 'Western, modern': 'western-modern', Numerology: 'numerology' };
    expect(RULES.flatMap((r) => (r.method ? [r.method] : [])).sort()).toEqual(METHODS.map((m) => m.id).sort());
    for (const m of METHODS) { const r = RULES.find((x) => x.method === m.id)!; expect(r.system, m.id).toBe(system[m.tradition]); expect(r.test?.rule, m.id).toBe(m.name); if (!m.read) expect(r.status, m.id).toBe('uncited'); }
  });
  it('does not mix systems without saying so', () => {
    const own: [RegExp, System][] = [[/sub-lord|placidus/i, 'kp'], [/muntha|ithasala/i, 'tajika'], [/\bpada\b|running sign/i, 'jaimini'], [/progressed|solar arc|horary/i, 'western-modern']];
    for (const r of RULES) for (const [word, system] of own) if (word.test(r.when)) expect(r.system, `${r.id}: ${word}`).toBe(system);
    expect(RULES.filter((r) => r.borrows).map((r) => [r.system, r.borrows])).toEqual([['prasna', 'parashari'], ['muhurta', 'parashari'], ['matching', 'parashari'], ['astra', 'parashari']]);
  });
  it('lists every chapter that the engine cites', () => {
    const listed = new Set(RULES.flatMap((r) => [r.source, r.also].flatMap((s) => (s ? [`${s.book} ${s.chapter}`] : [])))), book: Record<string, string> = { BPHS: 'Brihat Parashara Hora Shastra', Phaladeepika: 'Phaladeepika', 'Brihat Samhita': 'Brihat Samhita', 'Jataka Parijata': 'Jataka Parijata', 'Brihat Jataka': 'Brihat Jataka', Saravali: 'Saravali', 'Laghu Parashari': 'Laghu Parashari' }, missing = new Set<string>();
    for (const f of files('src/engine')) if (!f.endsWith('registry.ts')) for (const [, b, c] of readFileSync(f, 'utf8').matchAll(/(BPHS|Phaladeepika|Brihat Samhita|Jataka Parijata|Brihat Jataka|Saravali|Laghu Parashari) (\d+)/g)) if (!listed.has(`${book[b]} ${c}`)) missing.add(`${b} ${c} in ${f}`);
    expect([...missing]).toEqual([]);
  });
  it('takes test results from the saved numbers, and shows none that held', () => { for (const r of RULES) { expect(evidence(r).length > 0, r.id).toBe(!!r.test); expect(label(r)).toBe(r.test ? 'tested' : 'tradition'); for (const x of evidence(r)) { expect(x.look.n, r.id).toBeGreaterThan(0); expect(x.holds, r.id).toBe(false); } } });
  it('promises nothing', () => expect(JSON.stringify(RULES)).not.toMatch(/guarantee|will definitely|\d ?% (chance|sure|accura)/i));
});

describe('tables against the verses, typed in again by hand', () => {
  it('good houses and blocking houses, Phaladeepika 26, v2-8', () => {
    const pairs: Record<string, [number[], number[]]> = { Sun: [[11, 3, 10, 6], [5, 9, 4, 12]], Moon: [[7, 1, 6, 11, 10, 3], [2, 5, 12, 8, 4, 9]], Mars: [[3, 11, 6], [12, 5, 9]], Saturn: [[3, 11, 6], [12, 5, 9]], Mercury: [[2, 4, 6, 8, 10, 11], [5, 3, 9, 1, 8, 12]], Jupiter: [[2, 11, 9, 5, 7], [12, 8, 10, 4, 3]], Venus: [[1, 2, 3, 4, 5, 8, 9, 12, 11], [8, 7, 1, 10, 9, 5, 11, 6, 3]] };
    for (const [g, [good, block]] of Object.entries(pairs)) expect(GOOD[g], g).toEqual(Object.fromEntries(good.map((h, i) => [h, block[i]])));
    for (const g of ['Rahu', 'Ketu']) expect(Object.keys(GOOD[g]).map(Number), g).toEqual([3, 6, 10, 11]); expect(EXEMPT).toEqual({ Sun: 'Saturn', Saturn: 'Sun', Moon: 'Mercury', Mercury: 'Moon' });
  });
  it('planets that are hard for each rising sign, BPHS 34, v19-43', () => {
    const hard = ['Saturn Mercury Venus', 'Jupiter Venus Moon', 'Mars Jupiter Sun', 'Venus Mercury', 'Mercury Venus Saturn', 'Mars Jupiter Moon', 'Jupiter Sun Mars', 'Venus Mercury Saturn', 'Venus', 'Mars Jupiter Moon', 'Jupiter Moon Mars', 'Saturn Venus Sun Mercury'], set = (s: string) => s.split(' ').sort();
    NATURE.forEach(([, bad], i) => expect(set(bad), String(i)).toEqual(set(hard[i])));
  });
  it('periods in the order and years of BPHS 46, v12-15', () => { const k = DASHA.findIndex((d) => d[0] === 'Sun'); expect(nak(30)).toBe(2); /* Krittika */ expect(DASHA[2 % 9][0]).toBe('Sun'); expect(Array.from({ length: 9 }, (_, i) => DASHA[(k + i) % 9])).toEqual([['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17], ['Ketu', 7], ['Venus', 20]]); expect(DASHA.reduce((a, d) => a + d[1], 0)).toBe(120); });
});

describe('sums that must always hold', () => {
  it('ashtakavarga: each planet has its own total, in the table and in every chart', () => {
    const total = { Sun: 48, Moon: 49, Mars: 39, Mercury: 54, Jupiter: 56, Venus: 52, Saturn: 39 }; expect(Object.values(total).reduce((a, b) => a + b)).toBe(337);
    for (const g of SEVEN) { const rows = BAV[g].map((r) => r.split(' ').map(Number)); expect(rows).toHaveLength(8); for (const r of rows) { expect(new Set(r).size).toBe(r.length); expect(r.every((h) => h >= 1 && h <= 12)).toBe(true); } expect(rows.flat().length, g).toBe(total[g as keyof typeof total]); }
    for (let i = 0; i < 24; i++) { const n = e.natal(birth(`${1960 + 2 * i}-0${(i % 9) + 1}-15`, `${String(i).padStart(2, '0')}:10`)); for (const g of SEVEN) { expect(n.bav![g].reduce((a, b) => a + b), g).toBe(total[g as keyof typeof total]); expect(Math.max(...n.bav![g])).toBeLessThanOrEqual(8); } n.sav!.forEach((x, s) => expect(x).toBe(SEVEN.reduce((a, g) => a + n.bav![g][s], 0))); }
  });
  it('27 stars of 13°20′ and 108 quarters, each quarter one navamsa', () => {
    const w = 360 / 27, tiny = 1e-7; for (let k = 0; k < 27; k++) { expect(nak(k * w + tiny)).toBe(k); expect(nak((k + 1) * w - tiny)).toBe(k); expect(pada(k * w + tiny)).toBe(1); expect(pada((k + 1) * w - tiny)).toBe(4); }
    for (let q = 0; q < 108; q++) { const lon = (q + 0.5) * (w / 4); expect([nak(lon), pada(lon), varga(9, lon)]).toEqual([Math.floor(q / 4), (q % 4) + 1, q % 12]); } expect([nak(360), nak(-tiny)]).toEqual([0, 26]);
  });
  it('KP: 243 divisions of the stars, and 6 more where a sign ends inside one', () => {
    const key = (p: (typeof PARTS)[number]) => `${nak((p.from + p.to) / 2)} ${p.sub}`, count = new Map<string, number>(); for (const p of PARTS) count.set(key(p), (count.get(key(p)) ?? 0) + 1); const cut = [...count].filter(([, n]) => n > 1);
    expect([PARTS.length, count.size, cut.length]).toEqual([249, 243, 6]); expect(cut.every(([, n]) => n === 2)).toBe(true); expect(PARTS.reduce((a, p) => a + p.to - p.from, 0)).toBeCloseTo(360, 9);
    for (const [k] of cut) { const [a, b] = PARTS.filter((p) => key(p) === k); expect(a.to).toBe(b.from); expect(a.to % 30).toBe(0); expect(b.sign).toBe((a.sign + 1) % 12); }
  });
  it('KP: the two ways the code finds a sub-lord agree', () => { for (let i = 0; i < 40; i++) for (const p of e.kp(Date.UTC(1990, 0, 1) + i * 211.3 * DAY, null).planets) { const q = PARTS.find((x) => x.from <= p.lon && x.to > p.lon)!; expect([p.star, p.sub]).toEqual([q.star, q.sub]); } });
  it('Ketu always stands opposite Rahu', () => { for (const node of ['mean', 'true'] as const) for (let i = 0; i < 60; i++) { const t = Date.UTC(1950, 0, 1) + i * 397.3 * DAY; expect(Math.abs(norm(e.eph.body(t, 'Ketu', node).lon - e.eph.body(t, 'Rahu', node).lon) - 180)).toBeLessThan(1e-9); } });
  it('Muntha moves one sign a year and is back after twelve', () => { const n = e.natal(birth('1990-01-15')), c = ctx(e, n); for (let a = 0; a < 24; a++) expect(annual(c, a).muntha).toBe((sign(n.asc!) + a) % 12); });
});

describe('worked examples from the package', () => {
  it('the Moon at 15° Taurus leaves 6.25 of 10 years', () => { const [m] = vimshottari(45, 0, 365.25); expect(m.lord).toBe('Moon'); expect(m.end / DAY / 365.25).toBeCloseTo(6.25, 9); expect(nak(45)).toBe(3); });
  it('Saturn in the Moon period lasts 10 × 19 ÷ 120 years', () => { const s = split({ lord: 'Moon', start: 0, end: 10 }).find((x) => x.lord === 'Saturn')!; expect(s.end - s.start).toBeCloseTo(19 / 12, 9); });
  it('scores two stated chances', () => { const r = calibration([{ p: 0.7, hit: true }, { p: 0.6, hit: false }])!; expect(r.brier).toBeCloseTo(0.225, 12); /* (0.09 + 0.36) / 2 */ expect(r.base).toBe(0.25); expect(1 - r.brier / r.base).toBeCloseTo(0.1, 12); });
});

describe('birth time', () => {
  /** The same main period, found by its ruler, moves by less than a year when the clock moves by half an hour. */
  const moved = (minutes: number, date: string) => { const n = e.natal(birth(date)), m = shifted(e, n, minutes); return { real: m.dasha.map((p) => n.dasha.map((q) => (q.lord === p.lord ? Math.abs(p.start - q.start) / DAY : Infinity)).reduce((a, b) => Math.min(a, b))), shown: Math.abs(sensitivity(e, n, [minutes])[0].dashaDays), flip: m.dasha[0].lord !== n.dasha[0].lord }; };
  it('a flip of the first ruler still moves every main period by under a year', () => { const x = moved(-30, '1980-01-08'); expect(x.flip).toBe(true); expect(Math.max(...x.real.slice(1, 9))).toBeLessThan(366); });
  it('and the table on the birth time page says so', () => expect(moved(-30, '1980-01-08').shown).toBeLessThan(366));
  it('every main period keeps its nine rulers in order for all shifts the package asks for', () => { const n = e.natal(birth('1990-01-15')); for (const k of [-60, -30, -15, -5, -1, 1, 5, 15, 30, 60]) { const m = shifted(e, n, k); expect(m.ms - n.ms).toBe(k * 60000); expect(new Set(m.dasha.slice(0, 9).map((p) => p.lord)).size).toBe(9); } expect(NINE).toHaveLength(9); });
});
