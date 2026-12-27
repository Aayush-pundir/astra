import { describe, expect, it } from 'vitest';
import { astronomy } from '@/engine/astronomy'; import { DEFAULTS } from '@/engine/types'; import { createEngine } from '@/engine/vedic';
import { distinct, guesses, support, tally, testRange, type Answer, type Claim } from '@/lib/proof';
const e = createEngine(astronomy(), DEFAULTS), n = e.natal({ name: '', date: '1990-01-01', time: '10:00', certainty: 'exact', place: { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' } });
const claim = (id: string, start: string, end: string, x: Partial<Claim['data']> = {}): Claim => ({ id, kind: 'claim', day: start, at: 0, updated: 0, data: { topic: 'career', event: 'new-role', start, end, share: 0.2, need: 2, speaking: 5, methods: ['vimshottari', 'chara'], silent: [], tone: 0, guess: null, time: null, rules: 'r', engine: 'e', batch: 'b', lockedAt: Date.parse('2026-01-01'), ...x } });
const said = (x: Record<string, Answer>) => new Map(Object.entries(x));
describe('counting locked dates', () => {
  it('counts a repeated, overlapping prediction once, and keeps the first', () => { const a = claim('a', '2026-02-01', '2026-03-01', { lockedAt: 2 }), b = claim('b', '2026-02-20', '2026-04-01', { lockedAt: 1 }), c = claim('c', '2026-05-01', '2026-06-01', { lockedAt: 3 }); expect(distinct([a, b, c]).map((x) => x.id)).toEqual(['b', 'c']); expect(distinct([a, { ...b, data: { ...b.data, event: 'exam', topic: 'learning' } }])).toHaveLength(2); });
  it('leaves out what has not ended and shows what was not answered', () => { const list = [claim('a', '2026-02-01', '2026-03-01'), claim('b', '2026-04-01', '2026-05-01', { share: 0.4 }), claim('c', '2026-06-01', '2026-07-01'), claim('d', '2027-01-01', '2027-02-01')], [t] = tally(list, said({ a: 'happened', b: 'unclear', d: 'happened' }), '2026-12-28'); expect(t).toMatchObject({ name: 'Career', ended: 3, happened: 1, partly: 0, no: 0, open: 1, aside: 1 }); expect(t.share).toBeCloseTo((0.2 + 0.4 + 0.2) / 3); });
  it('can count by method and by distance', () => { const l = [claim('a', '2026-02-01', '2026-03-01'), claim('b', '2026-08-01', '2026-09-01')]; expect(tally(l, new Map(), '2026-12-28', 'method').map((x) => x.key).sort()).toEqual(['chara', 'vimshottari']); expect(tally(l, new Map(), '2026-12-28', 'ahead').map((x) => x.name).sort()).toEqual(['3 to 12 months ahead', 'Less than 3 months ahead']); });
  it('uses only the person’s own closed guesses, and partly is a no', () => { const l = [claim('a', '2026-02-01', '2026-03-01', { batch: 'ba', guess: 0.7 }), claim('b', '2026-04-01', '2026-05-01', { batch: 'bb', guess: 0.4 }), claim('c', '2026-06-01', '2026-07-01', { batch: 'bc' }), claim('d', '2026-08-01', '2026-09-01', { batch: 'bd', guess: 0.9 })]; expect(guesses(l, said({ a: 'happened', b: 'partly', c: 'happened', d: 'unclear' }), '2026-12-28')).toEqual([{ p: 0.7, hit: true }, { p: 0.4, hit: false }]); });
  it('counts one guess for a whole set of dates once', () => { const l = [claim('a', '2026-02-01', '2026-03-01', { batch: 'x', guess: 0.8 }), claim('b', '2026-05-01', '2026-06-01', { batch: 'x', guess: 0.8 })]; expect(guesses(l, said({ a: 'no', b: 'happened' }), '2026-12-28')).toEqual([{ p: 0.8, hit: true }]); expect(guesses(l, said({ a: 'no' }), '2026-12-28')).toEqual([]); });
});
describe('range and support', () => {
  const now = Date.parse('2026-12-28');
  it('starts at 12 or two years before the first event, and never without events', () => { expect(testRange(n, [], now)).toBeNull(); const r = testRange(n, [{ id: 'x', topic: 'career', ms: Date.parse('2015-06-01') }], now)!; expect(new Date(r.from).getUTCFullYear()).toBe(2013); expect(new Date(testRange(n, [{ id: 'x', topic: 'career', ms: Date.parse('2002-06-01') }], now)!.from).getUTCFullYear()).toBe(2002); });
  it('names the methods that point at an event, for a moved time, without changing the chart', () => { const before = JSON.stringify(n.birth), m = support(e, n, 8, [{ id: 'x', topic: 'career', ms: Date.parse('2015-06-01') }], Date.parse('2012-01-01'), now); expect(m.get('x')).toBeInstanceOf(Array); expect(JSON.stringify(n.birth)).toBe(before); });
});

import TIMED from '@/lib/timed-test.json';
import { METHODS as ALL } from '@/engine/predict/methods';
describe('timed-birth test shown on the proof page', () => {
  const names = new Set([...ALL.map((m) => m.name), 'Main or sub-period, classic', 'Two or more clocks together']), rows = TIMED.timed.flatMap((k) => k.rows);
  it('names real methods and holds totals only', () => { expect(rows).toHaveLength(53); for (const r of rows) expect(names.has(r.rule)).toBe(true); expect(JSON.stringify(TIMED)).not.toMatch(/Q\d{2,}|\d{4}-\d\d-\d\d/); });
  it('marks a rule as held only if both parts support it', () => { for (const r of [...rows, ...TIMED.natal.rows]) if (r.holds) expect(r.look.seen > r.look.chance && r.check.seen > r.check.chance && r.check.p < 0.05).toBe(true); expect(rows.some((r) => r.holds)).toBe(false); });
});
