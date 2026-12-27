import { LORD } from '../tables';
import { norm, type Graha } from '../types';
import { DRISHTI, houseFrom, sign, type Natal } from '../vedic';
import type { Reason } from '../analysis';
/** Laghu Parashari, read in the 1947 Sanskrit and Hindi edition of Achyutananda Jha. Chapter 3, on the time of death, is left out on purpose. */
const BOOK = 'Laghu Parashari', TH = (n: number) => `${n}${['', 'st', 'nd', 'rd'][n] ?? 'th'}`;
const owns = (n: Natal, g: Graha) => LORD.flatMap((l, i) => (l === g ? [houseFrom(i, sign(n.asc!))] : [])), node = (g: Graha) => g === 'Rahu' || g === 'Ketu';
/** By nature: Jupiter, Venus, Mercury, and the Moon when more than half lit (the text says full; the cut is ours). */
const kind = (n: Natal, g: Graha) => ['Jupiter', 'Venus', 'Mercury'].includes(g) || (g === 'Moon' && Math.abs(norm(n.planets.Moon.lon - n.planets.Sun.lon) - 180) < 90);
export interface Role { word: 'yoga' | 'good' | 'mixed' | 'hard' | 'plain'; why: Reason[] }
/** What a planet becomes for this rising sign, from the houses it rules (1, v6 to 12). */
export function role(n: Natal, g: Graha): Role | null {
  if (n.asc === null) return null; const o = owns(n, g), why: Reason[] = [], add = (side: Reason['side'], text: string, v: string) => why.push({ side, text, source: `${BOOK} ${v}` });
  if (node(g)) { const h = houseFrom(n.planets[g].sign, sign(n.asc)); add('note', `${g} rules no sign. It gives the results of your ${TH(h)} house and of the planets beside it.`, '1, v13'); return { word: 'plain', why }; }
  const trine = o.find((h) => h === 5 || h === 9), angle = o.find((h) => [4, 7, 10].includes(h)), low = o.find((h) => [3, 6, 11].includes(h)), eighth = o.includes(8) && g !== 'Sun' && g !== 'Moon';
  if (trine && angle) add('for', `${g} rules both your ${TH(angle)} and your ${TH(trine)} house, an angle and a trine.`, '1, v12; 2, v1-3'); else if (trine) add('for', `${g} rules your ${TH(trine)} house, a trine.`, '1, v6');
  else if (angle && kind(n, g)) add('against', `${g}, gentle by nature, rules your ${TH(angle)} house, an angle, and so holds back its good.`, '1, v7 and 10-11'); else if (angle) add('note', `${g}, harsh by nature, rules your ${TH(angle)} house, an angle, and so holds back its harm.`, '1, v7');
  if (low) add('note', `${g} rules your ${TH(low)} house, which this text calls hard.`, '1, v6'); if (eighth) add(o.includes(1) ? 'for' : 'note', o.includes(1) ? `${g} rules your 8th house and also your rising sign, so the fault is lifted.` : `${g} rules your 8th house.`, '1, v9');
  const bad = !!low || (eighth && !o.includes(1)), fine = !!trine || (eighth && o.includes(1)); return { word: trine && angle && !bad ? 'yoga' : fine && bad ? 'mixed' : fine ? 'good' : bad ? 'hard' : 'plain', why };
}
const looks = (n: Natal, a: Graha, b: Graha) => (DRISHTI[a] ?? [7]).includes(houseFrom(n.planets[b].sign, n.planets[a].sign));
/** The four ties the commentary lists, strongest first. */
export function tie(n: Natal, a: Graha, b: Graha): 'exchange' | 'look' | 'guest' | 'together' | null {
  const A = n.planets[a].sign, B = n.planets[b].sign, in_ = (s: number, g: Graha) => LORD[s] === g; if (a === b) return null;
  return in_(A, b) && in_(B, a) ? 'exchange' : looks(n, a, b) && looks(n, b, a) ? 'look' : (in_(A, b) && looks(n, b, a)) || (in_(B, a) && looks(n, a, b)) ? 'guest' : A === B ? 'together' : null;
}
/** How a sub-period works inside a main period (4 and 5). At most one judgement, so one fact is not counted twice. */
export function pair(n: Natal, main: Graha, sub: Graha): Reason[] {
  if (n.asc === null) return []; const say = (side: Reason['side'], text: string, v: string): Reason[] => [{ side, text, source: `${BOOK} ${v}` }];
  if (main === sub) return say('note', `${main} in its own sub-period shows only a general result. Its special result waits for planets tied to it.`, '4, v1-2');
  const t = tie(n, main, sub), a = owns(n, main), b = owns(n, sub), ang = (o: number[]) => o.some((h) => [1, 4, 7, 10].includes(h)), tri = (o: number[]) => o.some((h) => h === 5 || h === 9), M = role(n, main)!.word, S = role(n, sub)!.word;
  if (node(sub)) return M === 'yoga' && [5, 9].includes(houseFrom(n.planets[sub].sign, sign(n.asc))) && !t ? say('for', `${sub} sits in a trine, in the period of ${main}, which joins an angle and a trine.`, '4, v8') : [];
  if (node(main)) return [];
  if (M === 'hard') { if (S === 'yoga') return t ? say('note', `${main} is a hard planet here, but ${sub} is tied to it, so results are mixed.`, '5, v1-2') : say('against', `${main} is a hard planet here, and ${sub}, though strong for you, is not tied to it.`, '5, v2'); if (S === 'good') return t ? say('note', `${main} is a hard planet here, but ${sub} is tied to it, so results are mixed.`, '5, v1-2') : say('against', `${main} is a hard planet here, and ${sub} is not tied to it.`, '5, v1'); return []; }
  if ((ang(a) && tri(b)) || (tri(a) && ang(b))) return t ? say('for', `${main} and ${sub} rule an angle and a trine and are tied at birth.`, '2, v1-2; 4, v4') : say('against', `${main} and ${sub} rule an angle and a trine but are not tied at birth.`, '4, v4'); return [];
}
