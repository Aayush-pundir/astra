import { describe, expect, it } from 'vitest';
import { apart, lifted, swap, vigour } from '@/engine/predict/phala';
import { NINE, type Graha } from '@/engine/types';
import type { Natal } from '@/engine/vedic';
/** Hand-made charts. Unnamed planets sit at 5° of Gemini, the Sun at 25° of Leo, away from the rest. */
const chart = (asc: number, at: Partial<Record<Graha, number>> = {}, more: Partial<Record<Graha, object>> = {}) => ({ asc: asc * 30 + 5, planets: Object.fromEntries(NINE.map((g) => { const s = at[g] ?? (g === 'Sun' ? 4 : 2); return [g, { id: g, sign: s, lon: s * 30 + (g === 'Sun' ? 25 : 5), retro: false, ...more[g] }]; })) }) as unknown as Natal;
const [AR, TA, GE, CN, LE, VI, LI, SC, , CP, AQ, PI] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
describe('Phaladeepika, worked by hand', () => {
  it('cancels a fall in the three ways of 7 v26 to 30, and only then', () => {
    expect(lifted(chart(AR, { Mars: CN, Moon: CP }), 'Mars')).toBe('looked');
    expect(lifted(chart(AR, { Saturn: AR, Mars: TA, Venus: AQ }), 'Saturn')).toBe('pair'); expect(lifted(chart(AR, { Saturn: AR, Mars: CP }), 'Saturn')).toBe('looked'); // the fourth look of Mars
    expect(lifted(chart(AR, { Saturn: AR, Mars: AR, Venus: PI, Moon: TA }), 'Saturn')).toBe('angle');
    expect(lifted(chart(AR, { Saturn: AR, Mars: TA, Venus: GE, Moon: PI }), 'Saturn')).toBe('angle'); // Venus is in the fourth from the Moon
    expect(lifted(chart(AR, { Saturn: AR, Mars: TA, Venus: PI, Moon: AR }), 'Saturn')).toBe(null); expect(lifted(chart(AR, { Saturn: LI }), 'Saturn')).toBe(null);
  });
  it('weighs a planet lost in the Sun, moving backwards, or in one sign in both charts', () => {
    expect(vigour(chart(AR, { Jupiter: LE }, { Jupiter: { lon: 142 } }), 'Jupiter').map((r) => r.side)).toEqual(['against']); expect(vigour(chart(AR, {}, { Jupiter: { retro: true } }), 'Jupiter').map((r) => r.side)).toEqual(['for']);
    expect(vigour(chart(AR, {}, { Rahu: { retro: true } }), 'Rahu')).toEqual([]); expect(vigour(chart(AR, { Jupiter: AR }, { Jupiter: { lon: 1 } }), 'Jupiter').map((r) => r.source)).toEqual(['Phaladeepika 20, v22']);
  });
  it('lets the navamsa overrule exaltation and fall, Jataka Parijata 6 v36', () => { const s = (lon: number) => vigour(chart(AR, { Sun: Math.floor(lon / 30) }, { Sun: { lon } }), 'Sun').filter((r) => r.source.startsWith('Jataka')).map((r) => r.side); expect(s(21)).toEqual(['against']); expect(s(1)).toEqual([]); expect(s(201)).toEqual(['for']); });
  it('counts the sub-period lord from the main lord, 20 v29', () => { const s = (v: number) => apart(chart(AR, { Sun: AR, Venus: v }), 'Sun', 'Venus')[0].side; expect([AR, TA, VI, LI, SC, PI].map(s)).toEqual(['note', 'note', 'against', 'note', 'against', 'against']); expect(apart(chart(AR), 'Sun', 'Sun')).toEqual([]); });
  it('sorts all 66 exchanges into 28 good, 8 mixed and 30 hard, 6 v32 to 34', () => {
    expect(swap(chart(AR, { Sun: CN, Moon: LE }), 4)).toEqual({ other: 5, side: 'for' }); expect(swap(chart(AR, { Mercury: CN, Moon: GE }), 3)).toEqual({ other: 4, side: 'note' }); expect(swap(chart(AR, { Mars: CN, Moon: SC }), 4)).toEqual({ other: 8, side: 'against' });
    expect(swap(chart(AR, { Sun: LE }), 5)).toBe(null); expect(swap(chart(AR, { Sun: CN, Moon: GE }), 5)).toBe(null);
    const n = { for: 0, note: 0, against: 0 }; for (let a = 1; a <= 12; a++) for (let b = a + 1; b <= 12; b++) n[[a, b].some((x) => [6, 8, 12].includes(x)) ? 'against' : [a, b].includes(3) ? 'note' : 'for']++; expect(n).toEqual({ for: 28, note: 8, against: 30 });
  });
});
