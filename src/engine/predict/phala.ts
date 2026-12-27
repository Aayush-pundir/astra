import { dignity, nearSun, type Reason } from '../analysis';
import { EXALT } from '../rules';
import { LORD } from '../tables';
import type { Graha } from '../types';
import { DRISHTI, houseFrom, sign, varga, type Natal } from '../vedic';
/** Phaladeepika, read in full in the English edition of 1937. Rules on death, illness and bodily marks are left out on purpose. */
const BOOK = 'Phaladeepika', ANGLE = [1, 4, 7, 10], HARD = [6, 8, 12], TH = (n: number) => `${n}${['', 'st', 'nd', 'rd'][n] ?? 'th'}`;
/** Why a fall counts as cancelled (7, v26 to 30), or null. The first form is met by many charts, so on its own it says little. */
export function lifted(n: Natal, g: Graha): 'looked' | 'pair' | 'angle' | null {
  const p = n.planets[g]; if (dignity(g, p.sign, p.lon % 30) !== 'debilitated') return null;
  const a = LORD[p.sign] as Graha, b = LORD[Math.floor(EXALT[g]![0])] as Graha, at = (x: Graha) => n.planets[x].sign, seats = [n.planets.Moon.sign, ...(n.asc === null ? [] : [sign(n.asc)])];
  if (a !== g && (DRISHTI[a] ?? [7]).includes(houseFrom(p.sign, at(a)))) return 'looked'; if (a !== b && ANGLE.includes(houseFrom(at(a), at(b)))) return 'pair';
  return [a, b].some((x) => seats.some((s) => ANGLE.includes(houseFrom(at(x), s)))) ? 'angle' : null;
}
/** How strong a period planet is, beyond its sign (20, v14, 22 and 30). */
export function vigour(n: Natal, g: Graha): Reason[] {
  const p = n.planets[g], out: Reason[] = [], add = (side: Reason['side'], text: string, v: string) => out.push({ side, text, source: `${BOOK} ${v}` }), node = g === 'Rahu' || g === 'Ketu', cut = lifted(n, g);
  if (cut) add('for', { looked: `The fall of ${g} is cancelled: the lord of its sign looks at it.`, pair: `The fall of ${g} is cancelled: the lords of its sign and of its exaltation sign are in angles from each other.`, angle: `The fall of ${g} is cancelled: the lord of its sign or of its exaltation sign is in an angle. Many charts have this.` }[cut], '7, v26-30');
  if (nearSun(n).some((x) => x.id === g && x.hidden) && dignity(g, p.sign, p.lon % 30) !== 'debilitated') add('against', `${g} was lost in the light of the Sun at birth, which this text treats like a fall.`, '20, v30');
  if (p.retro && !node) add('for', `${g} was moving backwards at birth, which this text counts as strong.`, '20, v14'); if (varga(9, p.lon) === p.sign) add('for', `${g} has the same sign in the birth chart and in D9.`, '20, v22');
  const top = EXALT[g]?.[0], s9 = varga(9, p.lon), JP = 'Jataka Parijata 6, v36'; if (top !== undefined && p.sign === top && s9 === (top + 6) % 12) out.push({ side: 'against', text: `${g} is exalted, but its D9 sign is its fall, so it acts as fallen.`, source: JP }); if (top !== undefined && p.sign === (top + 6) % 12 && s9 === top) out.push({ side: 'for', text: `${g} is in its fall, but its D9 sign is its exaltation, so it acts as exalted.`, source: JP }); return out;
}
/** The sub-period lord counted from the main lord (20, v29). The good places are most of the circle, so only the hard ones weigh. */
export function apart(n: Natal, main: Graha, sub: Graha): Reason[] {
  if (main === sub) return []; const h = houseFrom(n.planets[sub].sign, n.planets[main].sign);
  return [{ side: HARD.includes(h) ? 'against' : 'note', text: `${sub} is ${TH(h)} from ${main} at birth.`, source: `${BOOK} 20, v29` }];
}
/** Two houses whose lords sit in each other's signs (6, v32 to 34). */
export function swap(n: Natal, h: number): { other: number; side: Reason['side'] } | null {
  if (n.asc === null) return null; const asc = sign(n.asc), s = (asc + h - 1) % 12, there = n.planets[LORD[s] as Graha].sign, other = houseFrom(there, asc);
  if (other === h || LORD[there] === LORD[s] || n.planets[LORD[there] as Graha].sign !== s) return null; return { other, side: [h, other].some((x) => HARD.includes(x)) ? 'against' : [h, other].includes(3) ? 'note' : 'for' };
}
