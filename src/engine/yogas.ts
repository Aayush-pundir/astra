import { tie } from './predict/laghu';
import { swap } from './predict/phala';
import { LORD } from './tables';
import type { Graha } from './types';
import { houseFrom, sign, type Natal } from './vedic';
export interface Yoga { name: string; result: string; about: string; source: string }
const FIVE: Graha[] = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], list = (g: Graha[]) => g.join(', ');
/** Yogas of Brihat Jataka, Saravali and Jataka Parijata whose conditions can be checked exactly. Rahu and Ketu are not named by these texts here, so they do not count. Texts on death, illness, caste and insults are left out. */
export function yogas(n: Natal): Yoga[] {
  const p = n.planets, at = (g: Graha, from: number) => houseFrom(p[g].sign, from), out: Yoga[] = [], add = (name: string, result: string, about: string, source: string) => out.push({ name, result, about, source });
  const moon = p.Moon.sign, next = FIVE.filter((g) => at(g, moon) === 2), last = FIVE.filter((g) => at(g, moon) === 12), BJ = 'Brihat Jataka 13, v3-8; Saravali 13';
  if (next.length && last.length) add('Durudhura yoga', 'Present', `On both sides of your Moon: ${list([...last, ...next])}. It is linked with comfort, giving and helpers.`, BJ);
  else if (next.length) add('Sunapha yoga', 'Present', `In the sign after your Moon: ${list(next)}. It is linked with earning by your own effort and a good name.`, BJ);
  else if (last.length) add('Anapha yoga', 'Present', `In the sign before your Moon: ${list(last)}. It is linked with a good bearing and content.`, BJ);
  else { const held = [...FIVE, 'Sun' as Graha].filter((g) => [1, 4, 7, 10].includes(at(g, moon))); add('Kemadruma', held.length ? 'Disputed' : 'Possible', held.length ? `No planet stands on either side of your Moon, but one is in an angle from it: ${list(held)}. Many teachers count this as cancelled; Brihat Jataka does not.` : 'No planet stands on either side of your Moon. The old texts call it a lonelier path. They do not agree on when it counts, and it is not a verdict.', 'Brihat Jataka 13, v3; Saravali 13, v2'); }
  const sun = p.Sun.sign, after = FIVE.filter((g) => at(g, sun) === 2), before = FIVE.filter((g) => at(g, sun) === 12);
  if (after.length || before.length) add(after.length && before.length ? 'Ubhayachari yoga' : after.length ? 'Vesi yoga' : 'Vasi yoga', 'Present', `Beside your Sun: ${list([...before, ...after])}. Mercury and Venus always stay near the Sun, so many charts have this.`, 'Saravali 14');
  const soft = (['Mercury', 'Jupiter', 'Venus'] as Graha[]).filter((g) => [6, 7, 8].includes(at(g, moon))), hard = (['Sun', 'Mars', 'Saturn'] as Graha[]).filter((g) => [6, 7, 8].includes(at(g, moon)));
  if (soft.length === 3) add('Adhi yoga', hard.length ? 'Disputed' : 'Present', `Mercury, Jupiter and Venus are all in the 6th, 7th and 8th from your Moon.${hard.length ? ` Saravali asks that no harsh planet be there, but these are: ${list(hard)}.` : ''} It is linked with leading others.`, 'Brihat Jataka 13, v2; Saravali 35, v21-22');
  if (n.asc !== null) { const asc = sign(n.asc), lord = (h: number) => LORD[(asc + h - 1) % 12] as Graha, tied = (a: number, b: number) => lord(a) !== lord(b) && ['exchange', 'look', 'together'].includes(tie(n, lord(a), lord(b)) ?? '');
    if (tied(9, 10)) add('Raja yoga of the 9th and 10th', 'Present', `${lord(9)} and ${lord(10)}, lords of your 9th and 10th houses, are tied. It is linked with standing and work that suits you.`, 'Jataka Parijata 7, v21; Laghu Parashari 2');
    const angle = (g: Graha) => [1, 4, 7, 10].includes(at(g, asc)), a = lord(2), b = lord(11); if (a !== b && (swap(n, 2)?.other === 11 || (angle(a) && angle(b)) || (at(a, asc) === 11 && at(b, asc) === 11))) add('Dhana yoga of the 2nd and 11th', 'Present', `${a} and ${b}, lords of your 2nd and 11th houses, support each other by place. It is linked with savings and gains. It is no promise of money.`, 'Jataka Parijata 11, v50 and v59'); }
  return out;
}
