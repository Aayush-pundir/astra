import { regard } from '../analysis';
import { TARA } from '../tables';
import { nak, NAKS } from '../vedic';
import { houseFrom, LORD, sign, type Natal } from './core';
import { apart, ASPECT, trop } from './west';
import type { Ctx } from './core';
const GANA = '0 1 2 1 0 1 0 0 2 2 1 1 0 2 0 2 0 2 2 1 1 0 2 2 1 1 0'.split(' ').map(Number), GN = ['gentle (Deva)', 'human (Manushya)', 'fierce (Rakshasa)'], NADI = ['Adi', 'Madhya', 'Antya'], VARNA = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'];
export const nadi = (star: number) => [0, 1, 2, 2, 1, 0][star % 6], gana = (star: number) => GANA[star];
export interface Point { name: string; about: string; fits: boolean | null; text: string; source: string }
/** Points of the common matching custom, each on its own. No total is shown: a sum of 36 hides what differs. Two customs, yoni and vashya, are left out because no table for them was checked. */
export function match(a: Natal, b: Natal): Point[] {
  const custom = 'Common matching custom, not read in a text', A = nak(a.planets.Moon.lon), B = nak(b.planets.Moon.lon), s = a.planets.Moon.sign, t = b.planets.Moon.sign, la = LORD[s], lb = LORD[t], x = la === lb ? 'friend' : regard(la, lb), y = la === lb ? 'friend' : regard(lb, la), d = houseFrom(t, s), t1 = TARA[(B - A + 27) % 9], t2 = TARA[(A - B + 27) % 9];
  return [{ name: 'Friendship of Moon lords', about: 'how minds get along', fits: x === 'enemy' || y === 'enemy' ? false : x === 'friend' || y === 'friend' ? true : null, text: la === lb ? `Both Moons have the same ruler, ${la}.` : `${la} sees ${lb} as ${x}. ${lb} sees ${la} as ${y}.`, source: 'BPHS 3, v55' }, { name: 'Moon signs', about: 'daily life together', fits: ![2, 12, 5, 9, 6, 8].includes(d), text: `The second Moon is in place ${d} from the first.`, source: custom }, { name: 'Temperament', about: 'pace and temper', fits: gana(A) === gana(B) ? true : gana(A) + gana(B) === 1 ? null : false, text: `${NAKS[A]} is ${GN[gana(A)]}. ${NAKS[B]} is ${GN[gana(B)]}.`, source: custom }, { name: 'Nadi', about: 'an old rule about family', fits: nadi(A) !== nadi(B), text: `${NADI[nadi(A)]} and ${NADI[nadi(B)]}.`, source: custom }, { name: 'Star count', about: 'mutual support', fits: t1[1] > 0 && t2[1] > 0 ? true : t1[1] > 0 || t2[1] > 0 ? null : false, text: `${t1[0]} one way, ${t2[0]} the other.`, source: 'Muhurta tradition' }, { name: 'Varna', about: 'an old social rule, shown only for completeness', fits: null, text: `${VARNA[s % 4]} and ${VARNA[t % 4]}.`, source: custom }];
}
/** Western view: close aspects between the two charts. */
export const between = (a: Ctx, b: Ctx) => { const p = trop(a).p, q = trop(b).p, L = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']; return L.flatMap((x) => L.flatMap((y) => ASPECT.flatMap(([deg, name, tone]) => { const off = Math.abs(apart(p[x], q[y]) - deg); return off <= 3 ? [{ a: x, b: y, name, tone, off }] : []; }))).sort((x, y) => x.off - y.off).slice(0, 8); };
export { sign };
