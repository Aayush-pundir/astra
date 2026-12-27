import { house, dignity, type Reason } from '../analysis';
import { EXALT } from '../rules';
import { LORD } from '../tables';
import { DAY, NINE, norm, type Graha } from '../types';
import { houseFrom, sign, type Engine, type Natal } from '../vedic';
/** Changes whenever a rule here could give a different answer. Stored with every locked prediction, so old ones stay readable. */
export const RULES_VERSION = 'rules 2';

export const TOPICS = ['career', 'money', 'partner', 'learning', 'home', 'travel', 'family', 'inner'] as const;
export type Topic = (typeof TOPICS)[number];
export const TOPIC_NAME: Record<Topic, string> = { career: 'Career', money: 'Money', partner: 'Relationship', learning: 'Learning', home: 'Home and property', travel: 'Travel and moving', family: 'Family and children', inner: 'Inner life' };
/** A real event with a test anyone can apply. A theme is not an event. */
export interface EventDef { id: string; topic: Topic; name: string; test: string; other: string }
export const EVENTS: EventDef[] = [
  { id: 'new-role', topic: 'career', name: 'A new job, role or promotion', test: 'You start a new job, or your title or duties change in writing.', other: 'More responsibility or notice at work, with no change of role.' },
  { id: 'leave-job', topic: 'career', name: 'Leaving a job or closing a business', test: 'Your last working day falls in this time.', other: 'Strain at work, or a break, without leaving.' },
  { id: 'start-business', topic: 'career', name: 'Starting a business', test: 'You register it, or get your first paying customer.', other: 'Planning or a side project.' },
  { id: 'income-up', topic: 'money', name: 'A lasting rise in income', test: 'Your regular monthly income rises by a tenth or more.', other: 'A one-time gain, or lower costs.' },
  { id: 'big-cost', topic: 'money', name: 'A large cost or loan', test: 'You pay, or borrow, more than two months of income at once.', other: 'Many smaller costs.' },
  { id: 'commitment', topic: 'partner', name: 'Engagement or marriage', test: 'An engagement or a wedding takes place.', other: 'A relationship becomes more serious, with no ceremony.' },
  { id: 'new-bond', topic: 'partner', name: 'A new relationship', test: 'You both agree that you are together.', other: 'New friends, or a business partner.' },
  { id: 'exam', topic: 'learning', name: 'Passing an exam or finishing a course', test: 'You have a result or a certificate.', other: 'Learning a skill without a certificate.' },
  { id: 'admission', topic: 'learning', name: 'Starting a course or degree', test: 'You enrol, or classes begin.', other: 'Reading and learning on your own.' },
  { id: 'move', topic: 'home', name: 'Moving home', test: 'You sleep at a new address from then on.', other: 'Repairs or changes at home.' },
  { id: 'property', topic: 'home', name: 'Buying or selling property or a vehicle', test: 'The papers are signed.', other: 'Searching, or talks that do not finish.' },
  { id: 'long-trip', topic: 'travel', name: 'A long journey', test: 'You travel to another country, or stay away for over a week.', other: 'Short trips, or work with people far away.' },
  { id: 'relocate', topic: 'travel', name: 'Moving to another city or country', test: 'You live there for over three months.', other: 'A long visit.' },
  { id: 'child', topic: 'family', name: 'A child joins the family', test: 'A birth or adoption in your own household.', other: 'More time with children, or a creative project.' },
  { id: 'family-event', topic: 'family', name: 'A large family event', test: 'A wedding, birth or similar event of a close relative.', other: 'More family contact than usual.' },
];

export interface Slice { from: number; to: number; /** The method points at this subject now. */ on: boolean; /** 1 helps, -1 strains, 0 mixed or silent. */ tone: -1 | 0 | 1; why: Reason[] }
export type Family = 'vimshottari' | 'gochar' | 'jaimini' | 'annual' | 'profection' | 'releasing' | 'progression' | 'transit' | 'number';
export interface Method {
  id: string; name: string; tradition: 'Parashari' | 'Jaimini' | 'KP' | 'Tajika' | 'Western, traditional' | 'Western, modern' | 'Numerology';
  /** Methods in one family use the same clock. They are counted once, never as separate confirmations. */
  family: Family; source: string; /** Was the rule read in a text, or is it common practice we have not read in one? */ read: boolean;
  needs: 'time' | 'date'; topics: readonly Topic[]; about: string;
  run(c: Ctx, topic: Topic, from: number, to: number): Slice[];
}
export interface Ctx { e: Engine; n: Natal; /** Shared by all methods of one chart, so slow sky searches run once. */ memo: Map<string, unknown> }
export const ctx = (e: Engine, n: Natal): Ctx => ({ e, n, memo: new Map() });
export function keep<T>(c: Ctx, key: string, make: () => T): T { if (!c.memo.has(key)) c.memo.set(key, make()); return c.memo.get(key) as T; }
/** A chart for the same person at another birth minute. Planet searches do not depend on it, so they are shared. */
export const YEAR = 365.2425 * DAY;
export const BEN = ['Jupiter', 'Venus'], MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];

// ---------- houses each subject uses ----------
/** The first house is the main one. BPHS 11 names the matters of the houses; the choice of helpers is ours. */
export const HOUSE: Record<Topic, { main: number; also: number[]; signs: Graha[] }> = {
  career: { main: 10, also: [6], signs: ['Saturn', 'Sun', 'Mercury'] }, money: { main: 2, also: [11], signs: ['Jupiter'] }, partner: { main: 7, also: [], signs: ['Venus'] }, learning: { main: 5, also: [4], signs: ['Mercury', 'Jupiter'] },
  home: { main: 4, also: [], signs: ['Moon'] }, travel: { main: 9, also: [12], signs: ['Rahu'] }, family: { main: 5, also: [2], signs: ['Jupiter'] }, inner: { main: 9, also: [12], signs: ['Jupiter', 'Ketu'] },
};
const TH = (n: number) => `${n}${[, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;
/** How a planet is tied to a subject in the birth chart. */
export function links(n: Natal, g: Graha, t: Topic): string[] {
  if (n.asc === null) return []; const asc = sign(n.asc), h = HOUSE[t], out: string[] = [];
  for (const x of [h.main, ...h.also]) { if (LORD[(asc + x - 1) % 12] === g) out.push(`${g} rules your ${TH(x)} house`); if (houseFrom(n.planets[g].sign, asc) === x) out.push(`${g} sits in your ${TH(x)} house`); }
  if (h.signs[0] === g) out.push(`${g} is a natural sign of this subject`); return out;
}
/** What BPHS 47 and 48 say about the period of this planet, from its place at birth. Both sides are listed. */
export function periodReasons(n: Natal, g: Graha): Reason[] {
  if (n.asc === null) return []; const asc = sign(n.asc), p = n.planets[g], h = houseFrom(p.sign, asc), d = dignity(g, p.sign, p.lon % 30), owns = LORD.flatMap((l, i) => (l === g ? [houseFrom(i, asc)] : [])), out: Reason[] = [], add = (side: Reason['side'], text: string, source: string) => out.push({ side, text, source });
  if (d === 'exalted' || d === 'moolatrikona' || d === 'own') add('for', `${g} is strong by sign at birth.`, 'BPHS 47'); if (d === 'debilitated' || d === 'unfriendly') add('against', `${g} is weak by sign at birth.`, 'BPHS 47, v6');
  const node = g === 'Rahu' || g === 'Ketu'; if ([6, 8, 12].includes(h) && !(node && h === 6)) add('against', `${g} is in your ${TH(h)} house, one of the three hard ones.`, 'BPHS 47, v6; 48, v7'); else if ([1, 4, 5, 7, 9, 10, 11].includes(h)) add('for', `${g} is in your ${TH(h)} house, an angle, a trine or the house of gains.`, 'BPHS 47; 48, v7'); if (node && [3, 6, 11].includes(h)) add('for', `${g} does well in the ${TH(h)} house.`, 'BPHS 48, v20');
  const trine = NINE.find((q) => q !== g && n.planets[q].sign === p.sign && LORD.some((l, i) => l === q && [5, 9].includes(houseFrom(i, asc))));
  const kon = owns.some((x) => [1, 5, 9].includes(x)), ken = owns.some((x) => [1, 4, 7, 10].includes(x)); if ((kon && [1, 4, 7, 10].includes(h)) || (ken && [1, 5, 9].includes(h))) add('for', `${g} joins an angle with a trine.`, 'BPHS 48, v12');
  if (owns.some((x) => x === 6 || x === 12 || (x === 8 && g !== 'Sun' && g !== 'Moon')) && !kon) { if (trine) add('for', `${g} rules a hard house, but stands with ${trine}, lord of a trine, which lifts it.`, 'BPHS 48, v14'); else add('against', `${g} rules a hard house.`, 'BPHS 48, v4-6'); } if (owns.includes(1) && owns.includes(6)) add('note', `${g} rules your 6th house and also your rising sign. Phaladeepika lets the rising sign win; BPHS does not say so.`, 'Phaladeepika 15, v10; BPHS 48, v18'); else if (owns.some((x) => x === 3 || x === 11 || (x === 6 && kon))) add('against', `${g} rules the ${TH(owns.find((x) => x === 3 || x === 11 || (x === 6 && kon))!)} house, whose lords the text calls unfavourable in their periods.`, 'BPHS 48, v18');
  for (const q of NINE) if (q !== g && n.planets[q].sign === p.sign) { if (BEN.includes(q)) add('for', `${q} stands with ${g}.`, 'BPHS 47'); else if (['Mars', 'Saturn'].includes(q)) add('against', `${q} stands with ${g}.`, 'BPHS 47'); } return out;
}
export const toneOf = (r: Reason[]): -1 | 0 | 1 => { const a = r.filter((x) => x.side === 'for').length, b = r.filter((x) => x.side === 'against').length; return a > b ? 1 : b > a ? -1 : 0; };
export const mean = (xs: (-1 | 0 | 1)[]): -1 | 0 | 1 => { const s = xs.reduce<number>((a, b) => a + b, 0); return s > 0 ? 1 : s < 0 ? -1 : 0; };
export { dignity, house, houseFrom, sign, norm, EXALT, LORD, NINE, DAY, TH };
export type { Engine, Graha, Natal, Reason };

/** Finds each moment between `from` and `to` when `f` takes a new value. `step` must be shorter than the shortest stay. */
export function changes<T>(f: (ms: number) => T, from: number, to: number, step: number, sharp = 60000): { from: number; to: number; value: T }[] {
  const out: { from: number; to: number; value: T }[] = []; let v = f(from), s = from;
  for (let t = from; t < to; t += step) { const u = Math.min(to, t + step), w = f(u); if (w !== v) { let a = t, b = u; while (b - a > sharp) { const m = (a + b) / 2; if (f(m) === v) a = m; else b = m; } out.push({ from: s, to: b, value: v }); s = b; v = w; } } out.push({ from: s, to, value: v }); return out;
}
