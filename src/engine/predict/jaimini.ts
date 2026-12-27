import { EXALT, houseFrom, keep, LORD, NINE, sign, type Ctx, type Graha, type Natal, type Reason } from './core';
/** Sign aspects, BPHS 8 v1-5: movable signs look at the fixed ones and fixed at the movable, never the neighbour; dual signs look at each other. */
export const looks = (a: number, b: number): boolean => { if (a === b) return false; const x = a % 3, y = b % 3, near = (a - b + 12) % 12 === 1 || (b - a + 12) % 12 === 1; return (x === 2 && y === 2) || (x === 0 && y === 1 && !near) || (x === 1 && y === 0 && !near); };
/** Odd-footed signs count forward. Groups of three from Aries. BPHS 46, v155-157. */
const forward = (s: number) => Math.floor(s / 3) % 2 === 0, step = (from: number, to: number, ahead: boolean) => (ahead ? to - from + 12 : from - to + 12) % 12;
const KIND = [0, 1, 2], rank = (s: number) => [0, 1, 2][KIND[s % 3]]; // movable, fixed, dual, rising in strength
/** Scorpio and Aquarius have two lords. The stronger one is used: BPHS 46, v158-166. */
export function lordOf(n: Natal, s: number): { lord: Graha; own: boolean } {
  const two: Partial<Record<number, [Graha, Graha]>> = { 7: ['Mars', 'Ketu'], 10: ['Saturn', 'Rahu'] }, pair = two[s]; if (!pair) return { lord: LORD[s] as Graha, own: false };
  const at = pair.map((g) => n.planets[g].sign); if (at[0] === s && at[1] === s) return { lord: pair[0], own: true }; if (at[0] === s) return { lord: pair[1], own: false }; if (at[1] === s) return { lord: pair[0], own: false };
  const high = pair.map((g, i) => EXALT[g]?.[0] === at[i]); if (high[0] !== high[1]) return { lord: pair[high[0] ? 0 : 1], own: false }; // v164: an exalted lord decides
  const mates = pair.map((g, i) => NINE.filter((q) => q !== g && n.planets[q].sign === at[i]).length), years = pair.map((_, i) => step(s, at[i], forward(s))), order = [mates[0] - mates[1], rank(at[0]) - rank(at[1]), years[0] - years[1]].find((x) => x !== 0) ?? 1; return { lord: pair[order > 0 ? 0 : 1], own: false };
}
export function charaYears(n: Natal, s: number): number {
  const { lord, own } = lordOf(n, s), at = n.planets[lord].sign; if (own || at === s) return 12; const y = step(s, at, forward(s)), e = EXALT[lord]?.[0]; return Math.max(1, y + (e === at ? 1 : e !== undefined && (e + 6) % 12 === at ? -1 : 0));
}
export interface SignPeriod { sign: number; start: number; end: number; subs: { sign: number; start: number; end: number }[] }
/** One round of the twelve signs from the rising sign. The text read gives no rule for a second round, so none is invented. Sub-periods: BPHS 51, v5-6. */
export const chara = (c: Ctx): SignPeriod[] => keep(c, 'chara', () => {
  const n = c.n, asc = sign(n.asc!), dir = forward((asc + 8) % 12) ? 1 : -1, year = c.e.settings.dashaYear * 86400000; let t = n.ms;
  return Array.from({ length: 12 }, (_, i) => { const s = (asc + dir * i + 144) % 12, len = charaYears(n, s) * year, start = t; t += len; const across = (s + 6) % 12, crowd = (x: number) => NINE.filter((g) => n.planets[g].sign === x).length, first = crowd(across) > crowd(s) ? across : s, d = s % 2 === 0 ? 1 : -1; return { sign: s, start, end: t, subs: Array.from({ length: 12 }, (_, j) => ({ sign: (first + d * j + 144) % 12, start: start + (len * j) / 12, end: start + (len * (j + 1)) / 12 })) }; });
});
/** Arudha pada of a house, BPHS 29 v1-5. */
export function arudha(n: Natal, h: number): number {
  const s = (sign(n.asc!) + h - 1) % 12, l = n.planets[lordOf(n, s).lord].sign, d = (l - s + 12) % 12, p = (l + d) % 12, off = (p - s + 12) % 12; return off === 0 ? (s + 9) % 12 : off === 6 ? (s + 3) % 12 : p;
}
/** What BPHS 50 says of the period of a sign. */
export function signReasons(n: Natal, s: number): Reason[] {
  const out: Reason[] = [], in_ = (k: number) => NINE.filter((g) => n.planets[g].sign === (s + k - 1) % 12), good = ['Jupiter', 'Venus', 'Mercury'], hard = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'], add = (side: Reason['side'], text: string) => out.push({ side, text, source: 'BPHS 50' });
  if (in_(1).some((g) => good.includes(g)) || good.includes(LORD[s])) add('for', 'A gentle planet sits in this sign or rules it.'); for (const k of [5, 9]) { if (in_(k).some((g) => good.includes(g))) add('for', 'A gentle planet is in a trine from this sign.'); if (in_(k).some((g) => hard.includes(g))) add('against', 'A hard planet is in a trine from this sign.'); }
  if (in_(11).length) add('for', 'The 11th from this sign, the place of gains, holds a planet.'); if (in_(8).some((g) => hard.includes(g))) add('against', 'A hard planet is 8th from this sign.'); if (in_(10).some((g) => hard.includes(g))) add('against', 'A hard planet is 10th from this sign.'); if ([3, 6].some((k) => in_(k).some((g) => hard.includes(g)))) add('for', 'A hard planet is 3rd or 6th from this sign, which the text links with winning.');
  if (!in_(1).length) add('against', 'No planet sits in this sign, so the text calls it weak.'); if (NINE.some((g) => n.planets[g].sign === s && (LORD[s] === g || EXALT[g]?.[0] === s))) add('for', 'A planet here is in its own or exalted sign.'); return out;
}
export { houseFrom };
