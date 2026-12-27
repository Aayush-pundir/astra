import { beforeAll, describe, expect, it } from 'vitest';
import { swiss } from '@/engine/swiss';
import { DAY, DEFAULTS, NINE, norm, type Birth, type Graha } from '@/engine/types';
import { createEngine, type Engine, type Natal } from '@/engine/vedic';
import { backtest, calibration, choose, interval, tail, type Past } from '@/engine/predict/backtest';
import { ask, predict, spans, type Said } from '@/engine/predict/combine';
import { ctx, TOPICS, type Ctx, type Topic } from '@/engine/predict/core';
import { arudha, chara, charaYears, lordOf, looks } from '@/engine/predict/jaimini';
import { METHODS, personalYear, silent } from '@/engine/predict/methods';
import { rectify, sensitivity, shifted, USES, type Rectified } from '@/engine/predict/rectify';
import { releasing, sunReturn, trop, YEARS } from '@/engine/predict/west';
import { random } from '@/lib/evaluate';

const PLACE = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' }, BIRTH: Birth = { name: '', date: '1990-01-01', time: '10:00', certainty: 'exact', place: PLACE };
let e: Engine, n: Natal, c: Ctx; const A = Date.parse('2008-01-01'), B = Date.parse('2026-01-01');
beforeAll(async () => { e = createEngine(await swiss(), DEFAULTS); n = e.natal(BIRTH); c = ctx(e, n); });
/** A hand-made chart: only signs matter for these rules. Unnamed planets sit in Gemini. */
const chart = (asc: number, at: Partial<Record<Graha, number>>) => ({ asc: asc * 30 + 5, planets: Object.fromEntries(NINE.map((g) => [g, { id: g, sign: at[g] ?? 2, lon: (at[g] ?? 2) * 30 + 5 }])) }) as unknown as Natal;
const [AR, TA, GE, CN, LE, VI, LI, SC, SG, CP, AQ, PI] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

describe('Jaimini rules, worked by hand', () => {
  it('signs look at each other as BPHS 8 says', () => { const seen = (s: number) => [...Array(12).keys()].filter((x) => looks(s, x)); expect(seen(AR)).toEqual([LE, SC, AQ]); expect(seen(CN)).toEqual([TA, SC, AQ]); expect(seen(TA)).toEqual([CN, LI, CP]); expect(seen(AQ)).toEqual([AR, CN, LI]); expect(seen(GE)).toEqual([VI, SG, PI]); for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) expect(looks(a, b)).toBe(looks(b, a)); });
  it('finds the pada and its exceptions, BPHS 29', () => { for (const [mars, pada] of [[GE, LE], [CN, CN], [LI, CP], [AR, CP], [CP, CN], [TA, GE]]) expect(arudha(chart(AR, { Mars: mars }), 1)).toBe(pada); });
  it('counts years forward or backward by the group of the sign, BPHS 46', () => { const y = (s: number, at: Partial<Record<Graha, number>>) => charaYears(chart(AR, at), s); expect(y(AR, { Mars: LE })).toBe(4); expect(y(AR, { Mars: AR })).toBe(12); expect(y(CN, { Moon: AR })).toBe(3); expect(y(CN, { Moon: TA })).toBe(3); expect(y(SG, { Jupiter: CN })).toBe(8); expect(y(LE, { Sun: LI })).toBe(9); });
  it('chooses between the two lords of Scorpio and Aquarius', () => {
    expect(charaYears(chart(AR, { Mars: SC, Ketu: SC }), SC)).toBe(12); expect(lordOf(chart(AR, { Mars: SC, Ketu: LE }), SC).lord).toBe('Ketu'); expect(charaYears(chart(AR, { Saturn: AQ, Rahu: LE }), AQ)).toBe(6);
    expect(lordOf(chart(AR, { Mars: LE, Venus: LE, Ketu: AR }), SC).lord).toBe('Mars'); // more planets
    expect(lordOf(chart(AR, { Mars: LE, Ketu: VI }), SC).lord).toBe('Ketu'); // dual over fixed
    expect(lordOf(chart(AR, { Mars: AR, Ketu: LI }), SC).lord).toBe('Ketu'); // both movable: 11 years over 5
    expect(charaYears(chart(AR, { Mars: CP, Ketu: PI, Venus: PI, Moon: PI }), SC)).toBe(3); // an exalted lord decides, and adds one
  });
  it('runs one round of twelve signs in the direction of the ninth sign', () => { const list = (asc: number) => chara({ e, n: { ...chart(asc, {}), ms: 0 } as Natal, memo: new Map() }).map((p) => p.sign); expect(list(AR).slice(0, 3)).toEqual([AR, TA, GE]); expect(list(TA).slice(0, 3)).toEqual([TA, AR, PI]); const all = chara(c); expect(new Set(all.map((p) => p.sign)).size).toBe(12); expect(all.every((p) => p.subs.length === 12 && Math.abs(p.subs[11].end - p.end) < 2)).toBe(true); });
});

describe('Western periods', () => {
  it('releases the signs by the years of Valens and jumps after a full round', () => {
    expect(YEARS.reduce((a, b) => a + b, 0)).toBe(211); const p = releasing(CP * 30 + 1, 0, 60 * 360 * DAY); expect([p[0].sign, p[0].end / (360 * DAY)]).toEqual([CP, 27]); expect(p[1].sign).toBe(AQ);
    const s = p[0].subs; expect(s.slice(0, 3).map((x) => x.sign)).toEqual([CP, AQ, PI]); expect(s[12].start / (30 * DAY)).toBe(211); expect(s[12].sign).toBe(CN); expect(s[13].sign).toBe(LE); expect(s.at(-1)!.end).toBe(p[0].end);
    expect(releasing(AR * 30, 0, DAY)[0].subs.length).toBeLessThan(12); // 15 years never complete a round
  });
  it('brings the Sun back to within one arcsecond', () => { for (const age of [0, 1, 17, 36, 80]) for (const sid of [true, false]) { const t = sunReturn(c, age, sid), lon = norm(e.eph.body(t, 'Sun', 'mean').lon - (sid ? e.eph.ayanamsa(t, 'lahiri') : 0)), goal = sid ? n.planets.Sun.lon : trop(c).p.Sun; expect(Math.abs(norm(lon - goal + 180) - 180) * 3600).toBeLessThan(1); expect(Math.abs(t - n.ms - age * 365.25 * DAY)).toBeLessThan(2 * DAY); } });
  it('gives each year of life its house', () => { const m = METHODS.find((x) => x.id === 'profection')!, at = (day: string, t: Topic) => m.run(c, t, Date.parse(day), Date.parse(day) + DAY)[0].on; expect(at('2017-06-01', 'home')).toBe(true); // age 27 = 24 + 3, 4th house
    expect(at('2020-06-01', 'partner')).toBe(true); // age 30, 7th
    expect(at('2023-06-01', 'career')).toBe(true); expect(at('2023-06-01', 'home')).toBe(false); });
  it('adds up the personal year', () => { expect(personalYear(15, 8, 2024)).toBe(4); /* 6+8+8=22 */ expect(personalYear(1, 1, 2026)).toBe(3); /* 1+1+10 */ expect(personalYear(29, 11, 1999)).toBe(5); /* 11+2+28=41 */ });
});

describe('every method', () => {
  it('covers the whole time without gaps, repeats itself, and never promises', () => {
    const fresh = ctx(e, n); for (const m of METHODS) for (const t of TOPICS) { if (silent(c, m, t)) continue; const s = m.run(c, t, A, B); expect(s[0].from, m.id).toBe(A); expect(s.at(-1)!.to, m.id).toBe(B); for (let i = 1; i < s.length; i++) expect(Math.abs(s[i].from - s[i - 1].to), m.id).toBeLessThan(1000); expect(s.every((x) => x.to > x.from && [-1, 0, 1].includes(x.tone)), m.id).toBe(true); if (t === 'career' || t === 'partner') expect(m.run(fresh, t, A, B), m.id).toEqual(s); expect(s.filter((x) => x.on).every((x) => x.why.length > 0), m.id).toBe(true); expect(JSON.stringify(s), m.id).not.toMatch(/\bwill\b|guarante|\d ?%|undefined|NaN/i); }
  });
  it('stays silent on houses without a birth time, and then gives no window', () => {
    const u = ctx(e, e.natal({ ...BIRTH, time: null, certainty: 'unknown' })); for (const s of ask(u, 'career', A, B)) if (s.method.needs === 'time') { expect(s.silent).toBe('It needs a birth time.'); expect(s.slices).toEqual([]); }
    const only = METHODS.map((m) => m.id).filter((id) => id !== 'vimshottari' && id !== 'kp'), p = predict(c, 'career', A, B, only); expect([p.state, p.windows.length, p.strongest]).toEqual(['missing', 0, null]);
  });
  it('counts methods of one family once', () => { const on = (id: string): Said => ({ method: METHODS.find((m) => m.id === id)!, silent: null, share: 1, slices: [{ from: 0, to: 10, on: true, tone: 1, why: [] }] }); const [s] = spans([on('vimshottari'), on('kp'), on('chara')], 0, 10); expect(s.methods).toEqual(['vimshottari', 'kp', 'chara']); expect(s.families).toEqual(['vimshottari', 'jaimini']); });
  it('gives windows only when they are narrow, and says how much time they cover', () => { let shown = 0; for (const t of TOPICS) { const p = predict(c, t, B, B + 5 * 365 * DAY); if (p.state !== 'window') { expect(p.windows).toEqual([]); expect(p.why).not.toBe(''); continue; } shown++; expect(p.share).toBeLessThanOrEqual(0.5); expect(p.need).toBeGreaterThanOrEqual(2); const sum = p.windows.reduce((a, w) => a + w.to - w.from, 0) / (p.to - p.from); expect(p.share).toBeCloseTo(sum, 9); expect(p.earliest!.from).toBeLessThanOrEqual(p.strongest!.from); expect(p.strongest!.from).toBeLessThanOrEqual(p.latest!.from); for (const w of p.windows) { expect(new Set(w.families).size).toBe(w.families.length); expect(w.best.from >= w.from && w.best.to <= w.to).toBe(true); } } expect(shown).toBeGreaterThan(3); });
});

describe('counting', () => {
  it('agrees with trying every combination', () => { const p = [0.1, 0.35, 0.5, 0.8, 0.22]; for (let k = 0; k <= 5; k++) { let sum = 0; for (let m = 0; m < 32; m++) { const on = p.map((_, i) => (m >> i) & 1); if (on.reduce((a, b) => a + b, 0) >= k) sum += p.reduce((a, q, i) => a * (on[i] ? q : 1 - q), 1); } expect(tail(p, k)).toBeCloseTo(sum, 12); } });
  it('gives the published Wilson interval', () => { const [a, b] = interval(10, 20); expect(a).toBeCloseTo(0.2993, 3); expect(b).toBeCloseTo(0.7007, 3); const [x, y] = interval(0, 10); expect(x).toBeCloseTo(0, 9); expect(y).toBeCloseTo(0.2775, 3); expect(interval(0, 0)).toEqual([0, 1]); });
  it('scores stated chances', () => { const r = calibration([{ p: 0.8, hit: true }, { p: 0.6, hit: false }, { p: 1, hit: true }])!; expect(r.brier).toBeCloseTo((0.04 + 0.36 + 0) / 3, 12); expect(r.loss).toBeCloseTo(-(Math.log(0.8) + Math.log(0.4) + Math.log(0.99)) / 3, 12); expect(r.base).toBeCloseTo(2 / 9, 12); expect(r.bins.reduce((a, b) => a + b.n, 0)).toBe(3); expect(r.bins[4].n).toBe(2); expect(calibration([])).toBeNull(); });
});

const pick = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
/** Results of the made-up trials, printed so that the report can quote measured rates. */
const say = (s: string) => process.stdout.write(`MEASURED ${s}\n`);
describe('made-up lives', () => {
  it('rarely praises a method when events are random, and finds one that was planted', () => {
    const r = random(11); let any = 0, changed = 0, found = 0; const N = 200, P = 40, SUB: Topic[] = ['career', 'money', 'partner', 'home'];
    for (let i = 0; i < N; i++) { const ev: Past[] = Array.from({ length: 20 }, (_, k) => ({ id: `${k}`, topic: pick(r, SUB), ms: A + r() * (B - A) })); if (backtest(c, ev, A, B).rows.some((x) => x.holds)) any++; if (i < 20 && choose(c, ev, A, B).state === 'change') changed++; }
    for (let i = 0; i < P; i++) { const ev: Past[] = Array.from({ length: 20 }, (_, k) => { const topic = pick(r, SUB), on = ask(c, topic, A, B).find((s) => s.method.id === 'chara')!.slices.filter((s) => s.on), s = pick(r, on); return { id: `${k}`, topic, ms: s.from + r() * (s.to - s.from) }; }); if (backtest(c, ev, A, B).rows.find((x) => x.id === 'chara')!.holds) found++; }
    say(`backtest: ${any} of ${N} random lives praised a method, choose changed ${changed} of 20, planted found ${found} of ${P}`); expect(any / N).toBeLessThan(0.09); expect(changed).toBeLessThanOrEqual(1); expect(found / P).toBeGreaterThan(0.9);
  }, 60000);
  it('says "few" until there are enough events', () => { const one: Past[] = [{ id: 'a', topic: 'career', ms: A + DAY }]; expect(backtest(c, one, A, B).state).toBe('few'); expect(choose(c, one, A, B).state).toBe('few'); });
});

describe('birth time', () => {
  const run = (g: Generator<number, Rectified>) => { for (;;) { const x = g.next(); if (x.done) return x.value; } };
  it('shows what moves, and leaves the original alone', () => { const before = JSON.stringify(n), t = sensitivity(e, n); expect(t).toHaveLength(10); expect(Math.abs(shifted(e, n, 10).ms - n.ms)).toBe(600000); expect(t.find((x) => x.minutes === 10)!.clock).toBe('10:10'); const m = t.find((x) => x.minutes === 30)!; expect(Math.abs(m.ascMove)).toBeGreaterThan(4); expect(Math.abs(m.ascMove)).toBeLessThan(13); expect(JSON.stringify(n)).toBe(before); });
  it('asks for more events first', () => expect(run(rectify(e, n, [], B)).state).toBe('few'));
  it('gives the same structure for births far north, far south and near midnight', () => { for (const [lat, lon, zone, time] of [[64.1, -21.9, 'Atlantic/Reykjavik', '03:00'], [-54.8, -68.3, 'America/Argentina/Ushuaia', '23:58'], [69.6, 18.9, 'Europe/Oslo', '12:00']] as const) { const m = e.natal({ ...BIRTH, date: '1985-06-20', time, place: { name: '', lat, lon, zone } }), k = ctx(e, m); for (const s of ask(k, 'partner', A, B)) { if (s.silent) { if (s.method.id === 'releasing') continue; expect(['kp', 'progression', 'arc'].includes(s.method.id) && lat > 66).toBe(true); continue; } expect(s.slices[0].from).toBe(A); expect(s.slices.at(-1)!.to).toBe(B); } expect(shifted(e, m, 5).ms).toBe(m.ms + 300000); } });
  it('mostly finds a planted time, and mostly finds nothing in random dates', () => {
    const r = random(5), before = JSON.stringify(n); let none = 0, near = 0, signal = 0, slowest = 0; const NOISE = +(process.env.NOISE ?? 0), N = +(process.env.TRIALS ?? 8), SUB: Topic[] = ['career', 'money', 'partner', 'home', 'family'];
    for (let i = 0; i < N; i++) {
      const off = pick(r, [-40, -28, -12, 16, 32, 44]), true_ = ctx(e, shifted(e, n, off)), said = new Map(SUB.map((t) => [t, spans(ask(true_, t, A, B, METHODS.map((m) => m.id).filter((id) => !USES.includes(id))), A, B).filter((s) => s.families.length >= 3)])), good: Past[] = Array.from({ length: 12 }, (_, k) => { const t = SUB[k % SUB.length], w = said.get(t)!, s = w.length ? pick(r, w) : { from: A, to: B }; return { id: `${k}`, topic: t, ms: k < NOISE ? A + r() * (B - A) : s.from + r() * (s.to - s.from) }; }), bad: Past[] = Array.from({ length: 10 }, (_, k) => ({ id: `${k}`, topic: pick(r, SUB), ms: A + r() * (B - A) }));
      const g = run(rectify(e, n, good, B)); if (Math.abs(g.top!.minutes - off) <= 8) near++; if (g.state === 'signal') signal++; const t0 = performance.now(), b = run(rectify(e, n, bad, B)); slowest = Math.max(slowest, performance.now() - t0); if (b.state === 'none') none++;
    }
    say(`rectify: planted within 8 minutes ${near} of ${N}, called a signal ${signal} of ${N}, random called none ${none} of ${N}, slowest ${(slowest / 1000).toFixed(1)} s`); expect(JSON.stringify(n)).toBe(before); expect(none).toBeGreaterThanOrEqual(Math.floor(N * 0.75)); expect(near).toBeGreaterThanOrEqual(Math.ceil(N * 0.6)); expect(slowest).toBeLessThan(10000);
  }, 120000);
});
