import type { Place } from '../types';
import { DASHA, type Natal } from '../vedic';
import { house } from '../analysis';
import { DAY, houseFrom, LORD, norm, sign, TH, type Engine, type Graha, type Reason, type Topic } from './core';
import { apart, ASPECT } from './west';
export const HOR = 'prashna 1';
export const QHOUSE: Record<Topic, number> = { career: 10, money: 2, partner: 7, learning: 9, home: 4, travel: 9, family: 5, inner: 9 };
export interface Answer { system: string; read: boolean; source: string; lean: 'yes' | 'no' | 'unclear'; why: Reason[]; cautions: string[] }
const SPAN = 360 / 27;
/** The 249 parts: each star cut into nine by dasha years, and cut again where a sign ends. */
export const PARTS: { from: number; to: number; sign: number; star: Graha; sub: Graha }[] = (() => { const out: (typeof PARTS)[number][] = []; for (let k = 0; k < 27; k++) { let a = k * SPAN; for (let j = 0; j < 9; j++) { const [sub, y] = DASHA[(k + j) % 9], b = a + (SPAN * y) / 120, edge = Math.ceil(a / 30 + 1e-9) * 30, cuts = edge > a + 1e-9 && edge < b - 1e-9 ? [a, edge, b] : [a, b]; for (let i = 0; i + 1 < cuts.length; i++) out.push({ from: cuts[i], to: cuts[i + 1], sign: Math.floor((cuts[i] + 1e-9) / 30) % 12, star: DASHA[k % 9][0], sub }); a = b; } } return out; })();
const KPYES: Record<Topic, number[]> = { career: [2, 6, 10, 11], money: [2, 6, 11], partner: [2, 7, 11], learning: [4, 9, 11], home: [4, 11, 12], travel: [3, 9, 12], family: [2, 5, 11], inner: [5, 9, 12] };
/** The next moment, within one turn of the sky, at which the wanted degree rises. */
export function risingAt(asc: (t: number) => number, goal: number, from: number): number {
  const step = 120000; for (let t = from; t < from + DAY; t += step) { const p = norm(asc(t) - goal + 180) - 180, q = norm(asc(t + step) - goal + 180) - 180; if (p <= 0 && q > 0 && q - p < 90) { let lo = t, hi = t + step; while (hi - lo > 5) { const m = (lo + hi) / 2; if (norm(asc(m) - goal + 180) - 180 > 0) hi = m; else lo = m; } return hi; } } return from;
}
export function kpAnswer(e: Engine, ms: number, place: Place, topic: Topic, number: number): Answer {
  const base = { system: 'KP', read: false, source: 'Significators from KP, volume I. The number and the sub-lord rule are commonly taught, not read in a text.', cautions: [] as string[] }, goal = PARTS[number - 1].from, a = (t: number) => norm(e.eph.ascendant(t, place.lat, place.lon) - e.eph.ayanamsa(t, 'krishnamurti'));
  const t = risingAt(a, goal, ms);
  const k = e.kp(ms, place), c = e.kp(t, place); if (!c.cusps) return { ...base, lean: 'unclear', why: [], cautions: ['Houses do not exist this far north or south, or the backup engine is running.'] };
  const cu = c.cusps.map((x) => x.lon), inside = (lon: number) => cu.findIndex((x, i) => norm(lon - x) < norm(cu[(i + 1) % 12] - x)) + 1, by = Object.fromEntries(k.planets.map((p) => [p.id, p])) as Record<string, (typeof k.planets)[number]>, own = (g: string) => [inside(by[g].lon), ...cu.flatMap((x, i) => (LORD[sign(x)] === g ? [i + 1] : []))], h = QHOUSE[topic], cusp = c.cusps[h - 1], all = [...new Set([...own(by[cusp.sub].star), ...own(cusp.sub)])].sort((x, y) => x - y), yes = KPYES[topic].filter((x) => all.includes(x)), no = [...new Set(KPYES[topic].map((x) => ((x + 10) % 12) + 1))].filter((x) => all.includes(x) && !KPYES[topic].includes(x));
  return { ...base, lean: yes.includes(h) || yes.length >= 2 ? (no.length > yes.length ? 'unclear' : 'yes') : yes.length ? 'unclear' : 'no', why: [{ side: 'note', text: `The ${TH(h)} house begins under ${cusp.sub} (sub-lord), in the star of ${by[cusp.sub].star}.`, source: 'KP, common teaching' }, ...(yes.length ? [{ side: 'for' as const, text: `It stands for helping houses: ${yes.join(', ')}.`, source: 'KP, volume I' }] : []), ...(no.length ? [{ side: 'against' as const, text: `It also stands for opposing houses: ${no.join(', ')}.`, source: 'KP, volume I' }] : [])] };
}
const ORB: Record<string, number> = { Saturn: 9, Jupiter: 9, Mars: 7, Sun: 15, Venus: 7, Mercury: 7, Moon: 12 }, ELEMENT = [['Sun', 'Jupiter'], ['Venus', 'Moon'], ['Saturn', 'Mercury'], ['Mars', 'Mars']], EX: Record<string, number> = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
const nature: Record<string, string> = { Sun: 'hot dry', Moon: 'cold moist', Mercury: 'cold dry', Venus: 'cold moist', Mars: 'hot dry', Jupiter: 'hot moist', Saturn: 'cold dry' }, rise: Record<number, string> = { 0: 'hot dry', 1: 'cold dry', 2: 'hot moist', 3: 'cold moist' };
const ORDER = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn']; // swiftest first
type At = (g: string, t: number) => number;
export interface Meeting { t: number; deg: number; name: string; tone: -1 | 0 | 1 }
/** First exact aspect of two bodies between `from` and `to`. A planet that turns back before the aspect is exact simply never meets, which is Lilly's refrenation. */
export function meet(at: At, a: string, b: string, from: number, to: number): Meeting | null {
  const step = a === 'Moon' || b === 'Moon' ? 3 * 3600000 : DAY, far = (t: number, goal: number) => norm(at(a, t) - at(b, t) - goal + 180) - 180;
  for (let t = from; t < to; t += step) { const end = Math.min(to, t + step); let first: Meeting | null = null;
    for (const [deg, name, tone] of ASPECT) for (const goal of deg === 0 || deg === 180 ? [deg] : [deg, 360 - deg]) { const p = far(t, goal), q = far(end, goal); if (Math.abs(p) > 30 || Math.abs(q) > 30 || p === 0 || (q !== 0 && p > 0 === q > 0)) continue; let lo = t, hi = end; while (hi - lo > 1000) { const m = (lo + hi) / 2; if (far(m, goal) > 0 === p > 0) lo = m; else hi = m; } if (!first || hi < first.t) first = { t: hi, deg, name, tone }; }
    if (first) return first; } return null;
}
/** Judged by William Lilly's method: is the question fit to judge, then do the two rulers come together? Christian Astrology, chapters 19 to 21. */
export function lilly(e: Engine, ms: number, place: Place, topic: Topic, hourLord: string | null): Answer {
  const base = { system: 'Western horary', read: true, source: 'William Lilly, Christian Astrology (1647)' }, S = 'Lilly, Christian Astrology', kept = new Map<string, number>(), at: At = (g, t) => { const k = g + t; let v = kept.get(k); if (v === undefined) kept.set(k, (v = e.eph.body(t, g as Graha, e.settings.node).lon)); return v; };
  const asc = e.eph.ascendant(ms, place.lat, place.lon), cu = e.eph.placidus(ms, place.lat, place.lon, 'R'), cautions: string[] = [], why: Reason[] = [], say = (lean: Answer['lean']): Answer => ({ ...base, lean, why, cautions }); if (!cu) { cautions.push('Houses do not exist this far north or south, or the backup engine is running.'); return say('unclear'); }
  const d = asc % 30, h = QHOUSE[topic], one = LORD[sign(asc)], two = LORD[sign(cu[h - 1])], moon = at('Moon', ms);
  const leaves = (g: string) => { const s = sign(at(g, ms)), jump = g === 'Moon' ? 3 * 3600000 : DAY; let t = ms; while (sign(at(g, t + jump)) === s && t < ms + 400 * DAY) t += jump; let hi = t + jump; while (hi - t > 1000) { const m = (t + hi) / 2; if (sign(at(g, m)) === s) t = m; else hi = m; } return t; };
  if (d < 3) cautions.push('The first three degrees are rising: Lilly calls it too early to judge.'); if (d > 27) cautions.push('The last three degrees are rising: Lilly calls it too late to judge.'); if (moon > 195 && moon < 225) cautions.push('The Moon is in the Via Combusta, which weakens the judgement.'); if (moon % 30 > 27) cautions.push('The Moon is at the end of a sign.');
  if (hourLord && hourLord !== one && !ELEMENT[sign(asc) % 4].includes(hourLord) && nature[hourLord] !== rise[sign(asc) % 4] && nature[hourLord] !== nature[one]) cautions.push(`The ruler of the hour, ${hourLord}, does not agree with the rising sign, so the question may not be ready.`);
  const moonEnd = leaves('Moon'), moonMeets = ORDER.filter((g) => g !== 'Moon').flatMap((g) => { const m = meet(at, 'Moon', g, ms, moonEnd); return m ? [{ g, ...m }] : []; }).sort((a, b) => a.t - b.t); if (!moonMeets.length) cautions.push('The Moon meets no planet before it changes sign (void of course): little comes of the matter.');
  if (one === two) { why.push({ side: 'note', text: `${one} rules both you and the matter, so the two rulers cannot be compared.`, source: S }); return say('unclear'); }
  why.push({ side: 'note', text: `${one} stands for you. ${two} stands for the matter, the ${TH(h)} house.`, source: S });
  /** `by` rules or is exalted in the sign where `g` stands, so `by` receives `g`. Triplicity, term and face are not used. */
  const receives = (by: string, g: string) => LORD[sign(at(g, ms))] === by || EX[by] === sign(at(g, ms)), own = (g: string) => receives(g, g), mutual = receives(one, two) && receives(two, one), houseBoth = LORD[sign(at(one, ms))] === two && LORD[sign(at(two, ms))] === one, end = Math.min(leaves(one), leaves(two)), m = meet(at, one, two, ms, end);
  if (m) {
    const near = Math.abs(apart(at(one, ms), at(two, ms)) - m.deg) <= (ORB[one] + ORB[two]) / 2, block = ORDER.find((g) => g !== 'Moon' && g !== one && g !== two && [one, two].some((x) => meet(at, g, x, ms, m.t)));
    const works = m.deg === 90 ? (own(one) && own(two)) || mutual : m.deg === 180 ? houseBoth : true; why.push({ side: works ? 'for' : 'against', text: `They come together exactly (${m.name}) before either leaves its sign${near ? ', and are already within orb' : ''}.`, source: `${S}, on perfection` });
    if (mutual) why.push({ side: 'for', text: 'Each receives the other in its own or exalted sign (mutual reception).', source: S }); else if (receives(one, two) || receives(two, one)) why.push({ side: 'for', text: 'One receives the other in its own or exalted sign (reception).', source: S });
    if (m.deg === 90 && !works) why.push({ side: 'against', text: 'By a square it succeeds only when both rulers stand in their own dignities or receive each other.', source: S }); if (m.deg === 180) why.push({ side: 'against', text: 'By an opposition it succeeds only when each stands in the other’s sign, and Lilly found that people then often regretted it.', source: S });
    if (block) why.push({ side: 'against', text: `${block} meets one of them first, which hinders the matter (prohibition).`, source: S }); return say(block || !works ? 'no' : 'yes');
  }
  // A swifter planet that has just left one ruler, is received by it, and meets the other ruler before anyone else.
  const parted = (g: string, x: string) => { const back = ms - (g === 'Moon' ? 6 * 3600000 : DAY); return ASPECT.some(([deg]) => { const o = Math.abs(apart(at(g, ms), at(x, ms)) - deg); return o < (ORB[g] + ORB[x]) / 2 && o > Math.abs(apart(at(g, back), at(x, back)) - deg); }); };
  for (const g of ORDER.filter((q) => q !== one && q !== two && ORDER.indexOf(q) < Math.min(ORDER.indexOf(one), ORDER.indexOf(two)))) for (const [x, y] of [[one, two], [two, one]]) { if (!parted(g, x) || !receives(x, g)) continue; const stop = leaves(g), k = meet(at, g, y, ms, stop); if (k && !ORDER.some((q) => q !== g && q !== y && meet(at, g, q, ms, k.t))) { why.push({ side: 'for', text: `${g} leaves ${x} and goes to ${y}, carrying the light between them (translation).`, source: S }); return say('yes'); } }
  // A slower planet that both rulers go to and that stands in a sign where both have dignity.
  const heavy = ORDER.find((g) => ORDER.indexOf(g) > Math.max(ORDER.indexOf(one), ORDER.indexOf(two)) && receives(one, g) && receives(two, g) && meet(at, one, g, ms, end) && meet(at, two, g, ms, end)); if (heavy) { why.push({ side: 'for', text: `Both go to ${heavy}, which they both receive (collection): it may come through a third person.`, source: S }); return say('yes'); }
  why.push({ side: 'against', text: 'The two rulers do not come together before one changes sign.', source: S });
  if (one !== 'Moon' && two !== 'Moon' && moonMeets[0]?.g === two && moonMeets[0].tone >= 0) { why.push({ side: 'for', text: `The Moon, which also stands for you, goes next to ${two}.`, source: S }); return say('unclear'); } return say('no');
}
/** Prasna read like a birth chart from the sign rising at the question. */
export function prasna(e: Engine, ms: number, place: Place, topic: Topic): Answer {
  const n = chartAt(e, ms, place), x = house(n, ({ career: 10, money: 2, partner: 7, learning: 5, home: 4, travel: 9, family: 5, inner: 9 } as const)[topic])!; return { system: 'Vedic prasna', read: true, source: 'Prasna Marga (B. V. Raman): the rising sign of the question is read like that of a birth chart', lean: x.lean === 'good' ? 'yes' : x.lean === 'hard' ? 'no' : 'unclear', why: x.reasons, cautions: ['The Arudha of the question, which needs an act of choice before an astrologer, is not used.'] };
}
export function chartAt(e: Engine, ms: number, place: Place): Natal { const asc = norm(e.eph.ascendant(ms, place.lat, place.lon) - e.eph.ayanamsa(ms, e.settings.ayanamsa)); const day = new Date(ms).toISOString(); return { ...e.natal({ name: '', date: day.slice(0, 10), time: day.slice(11, 16), certainty: 'exact', place: { ...place, zone: 'UTC' } }), asc, ms }; }
/** Two questions are the same when most of their longer words match. Asking until the answer pleases would spoil the test. */
export function same(a: string, b: string): boolean { const w = (s: string) => new Set(s.toLowerCase().normalize('NFKC').split(/[^\p{L}\p{M}\p{N}]+/u).filter((x) => x.length > 2)), A = w(a), B = w(b), k = [...A].filter((x) => B.has(x)).length; return a.trim().toLowerCase() === b.trim().toLowerCase() || (k > 0 && k / Math.max(1, Math.min(A.size, B.size)) >= 0.7); }
export { houseFrom };
