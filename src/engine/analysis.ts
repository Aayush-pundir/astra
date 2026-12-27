import { HOUSES, LORD } from './tables';
import { lifted, swap } from './predict/phala';
import { CHART_FOR, EXALT, KARAKAS, LORDS, MOOLA, type Lean, type Placement } from './rules';
import { DAY, NINE, norm, type Graha } from './types';
import { aspects, houseFrom, sign, varga, type Engine, type Natal } from './vedic';

export type Dignity = 'exalted' | 'moolatrikona' | 'own' | 'friendly' | 'neutral' | 'unfriendly' | 'debilitated';
/** Natural friendship, worked out from the rule and not from a remembered table: lords of the 2nd, 4th, 5th, 8th, 9th, 12th and exaltation signs, from the moolatrikona. BPHS 3, v55. */
export function regard(a: string, b: string): 'friend' | 'neutral' | 'enemy' {
  const from = MOOLA[a][0], signs = LORD.flatMap((l, i) => (l === b ? [i] : [])), kind = signs.map((s) => [2, 4, 5, 8, 9, 12].includes(houseFrom(s, from)) || s === EXALT[a][0]);
  return kind.every(Boolean) ? 'friend' : kind.some(Boolean) ? 'neutral' : 'enemy';
}
/** Full dignity needs the degree, which only the birth chart has. In a divisional chart pass the sign alone. */
export function dignity(id: string, s: number, deg?: number): Dignity | null {
  if (!(id in EXALT)) return null; // the texts disagree on the nodes, so nothing is claimed for them
  const [es] = EXALT[id], [ms, a, b] = MOOLA[id], inMoola = s === ms && deg !== undefined && deg >= a && deg < b;
  if (inMoola && es === ms) return 'moolatrikona'; if (s === es) return id === 'Mercury' && deg !== undefined && deg >= 20 ? 'own' : 'exalted'; if (s === (es + 6) % 12) return 'debilitated';
  if (inMoola) return 'moolatrikona'; if (LORD[s] === id) return 'own';
  return ({ friend: 'friendly', neutral: 'neutral', enemy: 'unfriendly' } as const)[regard(id, LORD[s])];
}
const WORTH: Record<Dignity, number> = { exalted: 2, moolatrikona: 2, own: 2, friendly: 1, neutral: 0, unfriendly: -1, debilitated: -2 };
const BENEFIC = ['Jupiter', 'Venus'], MALEFIC = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];

export interface Reason { side: 'for' | 'against' | 'note'; text: string; source: string }
export interface House { n: number; sign: number; lord: Graha; lordHouse: number; dignity: Dignity | null; residents: Graha[]; looks: Graha[]; karaka: Graha; placement: Placement; reasons: Reason[]; /** Counts of reasons only. Never a chance of an event. */ lean: Lean }
const th = (n: number) => `${n}${[, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;
/** One house in the birth chart, with every reason on both sides. Null without a birth time. */
export function house(n: Natal, h: number): House | null {
  if (n.asc === null) return null; const asc = sign(n.asc), s = (asc + h - 1) % 12, lord = LORD[s] as Graha, p = n.planets[lord], lh = houseFrom(p.sign, asc), d = dignity(lord, p.sign, p.lon % 30), karaka = KARAKAS[h - 1], k = n.planets[karaka], kd = dignity(karaka, k.sign, k.lon % 30), placement = LORDS[h - 1][lh - 1];
  const residents = NINE.filter((g) => n.planets[g].sign === s), asp = aspects(NINE.map((g) => ({ id: g, sign: n.planets[g].sign }))), virtual = aspects([...NINE.map((g) => ({ id: g, sign: n.planets[g].sign })), { id: 'house', sign: s }]).filter((a) => a.to === 'house').map((a) => a.from as Graha), joint = [...asp.filter((a) => a.to === lord).map((a) => a.from), ...NINE.filter((g) => g !== lord && n.planets[g].sign === p.sign)], reasons: Reason[] = [];
  const add = (side: Reason['side'], text: string, source: string) => reasons.push({ side, text, source });
  add(placement.lean === 'good' ? 'for' : placement.lean === 'hard' ? 'against' : 'note', `${lord}, lord of your ${th(h)} house, is in the ${th(lh)}: ${placement.text}.`, placement.source);
  if (d) add(WORTH[d] > 0 ? 'for' : WORTH[d] < 0 ? 'against' : 'note', `${lord} is ${d === 'own' ? 'in its own sign' : d === 'exalted' || d === 'debilitated' || d === 'moolatrikona' ? d : `in ${/^[aeiou]/.test(d) ? 'an' : 'a'} ${d} sign`}.`, 'BPHS 3, v49-55');
  for (const g of residents) add(BENEFIC.includes(g) || g === lord ? 'for' : MALEFIC.includes(g) && ![3, 6, 10, 11].includes(h) ? 'against' : 'note', `${g} sits in this house${g === lord ? ', its own' : MALEFIC.includes(g) && [3, 6, 10, 11].includes(h) ? ', where a hard planet can grow stronger with time' : ''}.`, g === lord ? 'Phaladeepika 15, v1' : 'BPHS 7, v36, and 11');
  for (const g of virtual) add(BENEFIC.includes(g) || g === lord ? 'for' : MALEFIC.includes(g) ? 'against' : 'note', g === lord ? `${g} looks at this house, its own.` : `${g} aspects this house.`, g === lord ? 'Phaladeepika 15, v1' : 'BPHS 26');
  const ex = swap(n, h); if (ex) add(ex.side, `The lords of your ${th(h)} and ${th(ex.other)} houses sit in each other’s signs.`, 'Phaladeepika 6, v32-34'); const cut = lifted(n, lord); if (cut) add('for', `The fall of ${lord} is cancelled.`, 'Phaladeepika 7, v26-30');
  if (joint.some((g) => BENEFIC.includes(g)) && !BENEFIC.includes(lord)) add('for', `${joint.find((g) => BENEFIC.includes(g))} joins or looks at ${lord}, which the text says softens a hard placement.`, 'BPHS 24, v6 and v94');
  if (kd && karaka !== lord) add(WORTH[kd] > 0 ? 'for' : WORTH[kd] < 0 ? 'against' : 'note', `${karaka}, the natural sign of this house, is ${kd === 'own' ? 'in its own sign' : kd === 'exalted' || kd === 'debilitated' || kd === 'moolatrikona' ? kd : `in ${/^[aeiou]/.test(kd) ? 'an' : 'a'} ${kd} sign`}.`, 'BPHS 32, v34');
  if (n.sav) { const b = n.sav[s]; add(b > 30 ? 'for' : b < 25 ? 'against' : 'note', `The sign holds ${b} ashtakavarga points.`, 'BPHS 72, v29'); }
  const plus = reasons.filter((r) => r.side === 'for').length, minus = reasons.filter((r) => r.side === 'against').length;
  return { n: h, sign: s, lord, lordHouse: lh, dignity: d, residents, looks: virtual, karaka, placement, reasons, lean: plus >= minus + 2 ? 'good' : minus >= plus + 2 ? 'hard' : 'mixed' };
}

export const SUBJECTS = { career: { houses: [10, 6, 2], chart: 10, planets: ['Sun', 'Saturn', 'Mercury'] }, money: { houses: [2, 11], chart: 2, planets: ['Jupiter'] }, partner: { houses: [7], chart: 9, planets: ['Venus', 'Jupiter'] }, learning: { houses: [5, 4], chart: 24, planets: ['Mercury', 'Jupiter'] }, home: { houses: [4], chart: 4, planets: ['Moon'] }, spirit: { houses: [9, 12], chart: 20, planets: ['Jupiter', 'Ketu'] } } as const;
export type Subject = keyof typeof SUBJECTS;
export interface Study { subject: Subject; houses: House[]; divided: { n: number; lines: { id: Graha; sign: number; dignity: Dignity | null; same: boolean }[] }; clash: string[]; timing: { main: Graha; sub: Graha; from: number; to: number; linked: string[] }[]; sure: ReturnType<typeof sureness> }
/** Natal promise, divisional support and timing, kept as separate layers and never summed into one number. */
export function study(e: Engine, n: Natal, subject: Subject, now: number): Study {
  const c = SUBJECTS[subject], houses = n.asc === null ? [] : c.houses.map((h) => house(n, h)!), ids = [...new Set<Graha>([...houses.map((h) => h.lord), ...(c.planets as readonly Graha[])])];
  const lines = ids.map((id) => { const s = varga(c.chart, n.planets[id].lon); return { id, sign: s, dignity: dignity(id, s), same: s === n.planets[id].sign }; }), clash: string[] = [];
  for (const l of lines) { const d1 = dignity(l.id, n.planets[l.id].sign, n.planets[l.id].lon % 30); if (d1 && l.dignity && WORTH[d1] * WORTH[l.dignity] < 0) clash.push(`${l.id} is ${WORTH[d1] > 0 ? 'well' : 'poorly'} placed in the birth chart but ${WORTH[l.dignity] > 0 ? 'well' : 'poorly'} placed in D${c.chart}. The two charts disagree, so neither reading should be pushed.`); }
  for (const h of houses) { const f = h.reasons.filter((r) => r.side === 'for').length, a = h.reasons.filter((r) => r.side === 'against').length; if (f && a) clash.push(`House ${h.n} has reasons on both sides: ${f} for, ${a} against.`); }
  const timing = n.dasha.flatMap((md) => md.subs.map((s) => ({ main: md.lord, sub: s.lord, from: s.start, to: s.end }))).filter((p) => p.to > now && p.from < now + 5 * 365.25 * DAY).map((p) => ({ ...p, linked: [...new Set([p.main, p.sub].flatMap((g) => [...houses.filter((h) => h.lord === g).map((h) => `${g} rules your ${th(h.n)} house`), ...houses.filter((h) => h.residents.includes(g)).map((h) => `${g} sits in your ${th(h.n)} house`), ...((c.planets as readonly string[]).includes(g) ? [`${g} is a natural sign of this subject`] : [])]))] }));
  return { subject, houses, divided: { n: c.chart, lines }, clash, timing, sure: sureness(e, n, c.chart) };
}
/** Six separate answers to "how far can this be trusted?". They are never merged and none is a chance of an event. */
export function sureness(e: Engine, n: Natal, chart = 1) {
  const min = n.birth.certainty === 'exact' ? 2 : n.birth.certainty === 'about' ? 15 : null, off = min === null ? null : edges(e, n, min, chart);
  return [
    e.eph.id.startsWith('swiss') ? { what: 'Calculation', word: 'High', why: 'Planet positions were checked against NASA JPL, within half an arcsecond.' } : { what: 'Calculation', word: 'Medium', why: 'The backup engine is running. It is good to about one arcminute.' },
    { what: 'Birth time', word: min === null ? 'Not known' : off!.length ? 'Sensitive' : 'Steady', why: min === null ? 'Without a birth time, houses and rising sign are not used.' : off!.length ? `If the birth time is off by ${min} minutes, this changes: ${off!.join(', ')}.` : `Nothing used here changes if the time is off by ${min} minutes.` },
    { what: 'Source', word: 'Medium', why: 'BPHS was read in one online edition that names no translator. Phaladeepika and Laghu Parashari were read in old scans. The books do not agree on every point.' },
    { what: 'Rule fit', word: 'Medium', why: 'The rules match your chart, but the text itself says strength can raise or cancel a result.' },
    { what: 'How specific', word: 'Low', why: 'These lines are broad and would fit many people.' },
    { what: 'Proof in your life', word: 'None yet', why: 'Only your own checked forecasts can change this.' },
  ];
}
/** What would change if the clock time were a little wrong. */
export function edges(e: Engine, n: Natal, minutes: number, chart = 1): string[] {
  if (n.asc === null) return []; const out: string[] = [], place = n.birth.place, asc = (ms: number) => norm(e.eph.ascendant(ms, place.lat, place.lon) - e.eph.ayanamsa(ms, e.settings.ayanamsa)), a = asc(n.ms - minutes * 60000), b = asc(n.ms + minutes * 60000);
  if (sign(a) !== sign(n.asc) || sign(b) !== sign(n.asc)) out.push('rising sign and every house');
  for (const c of new Set([9, 10, chart])) if (c > 1 && (varga(c, a) !== varga(c, n.asc) || varga(c, b) !== varga(c, n.asc))) out.push(`rising sign of D${c}`);
  return out;
}
/** Distance from the Sun inside which a planet is lost in its light, [direct, retrograde]. Surya Siddhanta 9, v6-9. The text counts degrees of rising time. Like most software, we compare plain longitude, so the edge is approximate. */
const HIDDEN: Partial<Record<Graha, [number, number]>> = { Mercury: [14, 12], Venus: [10, 8], Mars: [17, 17], Jupiter: [11, 11], Saturn: [15, 15] };
export const nearSun = (n: Natal) => (Object.keys(HIDDEN) as Graha[]).map((id) => { const gap = Math.abs(norm(n.planets[id].lon - n.planets.Sun.lon + 180) - 180), limit = HIDDEN[id]![n.planets[id].retro ? 1 : 0]; return { id, gap, limit, hidden: gap < limit }; }).filter((x) => x.gap < 20);
export const CHARTS = CHART_FOR; export const topicOf = (h: number) => HOUSES[h - 1];
