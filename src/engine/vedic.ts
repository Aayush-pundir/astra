import { BADYOGA, BAV, DEC, EFFECT, EXEMPT, GOOD, GROUP, HOUSES, KARANA, LORD, LORDTIP, NATURE, PERIOD, TARA, VERSE, YOGAS } from './tables';
import { at, localDay, offsetAt, toUtc } from './time';
import { DAY, NINE, SEVEN, norm, type Birth, type BodyName, type Ephemeris, type Graha, type Place, type Settings } from './types';

/** Changes whenever a result could change. Stored with every prediction. */
export const ENGINE_VERSION = 'astra-engine 1.0.0', SCORE_VERSION = 'score 1';
export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
export const DASHA: [Graha, number][] = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
const DAYLORD: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], HORA: Graha[] = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
const TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
const SPAN = 360 / 27;

export const sign = (lon: number) => Math.floor(norm(lon) / 30) % 12;
export const nak = (lon: number) => Math.floor(norm(lon) / SPAN) % 27;
export const pada = (lon: number) => Math.floor((norm(lon) % SPAN) / (SPAN / 4)) + 1;
export const houseFrom = (s: number, ref: number) => ((s - ref + 12) % 12) + 1;
export const ordinal = (n: number) => n + (n > 10 && n < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'));

// ---------- divisional charts, BPHS 6 ----------
const odd = (s: number) => s % 2 === 0, by = (s: number, m: number, f: number, d: number) => [m, f, d][s % 3];
const VARGA: Record<number, [string, (s: number, d: number) => number]> = {
  1: ['Whole life', (s) => s], 2: ['Wealth', (s, d) => (odd(s) === d < 15 ? 4 : 3)], 3: ['Siblings, courage', (s, d) => s + 4 * Math.floor(d / 10)], 4: ['Home, property', (s, d) => s + 3 * Math.floor(d / 7.5)],
  7: ['Children', (s, d) => s + (odd(s) ? 0 : 6) + Math.floor((d * 7) / 30)], 9: ['Marriage, dharma', (s, d) => s + by(s, 0, 8, 4) + Math.floor((d * 9) / 30)], 10: ['Career', (s, d) => s + (odd(s) ? 0 : 8) + Math.floor(d / 3)], 12: ['Parents', (s, d) => s + Math.floor(d / 2.5)],
  16: ['Vehicles, comforts', (s, d) => by(s, 0, 4, 8) + Math.floor((d * 16) / 30)], 20: ['Spiritual practice', (s, d) => by(s, 0, 8, 4) + Math.floor((d * 20) / 30)], 24: ['Education', (s, d) => (odd(s) ? 4 : 3) + Math.floor((d * 24) / 30)], 27: ['Strengths', (s, d) => [0, 3, 6, 9][s % 4] + Math.floor((d * 27) / 30)],
  30: ['Difficulties', (s, d) => (odd(s) ? (d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6) : d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7)], 40: ['Mother’s line', (s, d) => (odd(s) ? 0 : 6) + Math.floor((d * 40) / 30)], 45: ['Father’s line', (s, d) => by(s, 0, 4, 8) + Math.floor((d * 45) / 30)], 60: ['Finest detail', (s, d) => s + Math.floor(d * 2)],
};
export const VARGAS = Object.entries(VARGA).map(([n, [topic]]) => ({ n: +n, topic }));
/** Full aspects between birth planets, counted by sign: every planet looks at the 7th; Mars, Jupiter and Saturn also have their own. None for the nodes. BPHS 26. */
export const aspects = (list: { id: string; sign: number }[]) => list.flatMap((p) => (DRISHTI[p.id as Graha] ?? [7]).flatMap((h) => list.filter((q) => q.id !== p.id && houseFrom(q.sign, p.sign) === h).map((q) => ({ from: p.id, to: q.id, house: h }))));
export const varga = (n: number, lon: number) => VARGA[n][1](sign(lon), norm(lon) % 30) % 12;

// ---------- Vimshottari ----------
export interface Period { lord: Graha; start: number; end: number }
export interface MainPeriod extends Period { subs: Period[] }
export function split(p: Period): Period[] {
  const i = DASHA.findIndex((d) => d[0] === p.lord); let s = p.start;
  return Array.from({ length: 9 }, (_, j) => { const [lord, y] = DASHA[(i + j) % 9], e = j === 8 ? p.end : s + ((p.end - p.start) * y) / 120, r = { lord, start: s, end: e }; s = e; return r; });
}
export function vimshottari(moon: number, birth: number, yearDays: number): MainPeriod[] {
  const n = nak(moon), year = yearDays * DAY; let start = birth - (DASHA[n % 9][1] * (norm(moon) % SPAN) * year) / SPAN;
  return Array.from({ length: 10 }, (_, i) => { const [lord, y] = DASHA[(n + i) % 9], p = { lord, start, end: start + y * year }; start = p.end; return { ...p, subs: split(p) }; });
}

// ---------- natal chart ----------
export interface Placed { id: string; lon: number; sign: number; nakshatra: string; pada: number; speed: number; retro: boolean }
export interface Natal { birth: Birth; ms: number; ayanamsa: number; asc: number | null; planets: Record<Graha, Placed>; outer: Placed[]; dasha: MainPeriod[]; bav: Record<string, number[]> | null; sav: number[] | null; range: { early: number; late: number } | null }
export class NeedsChoice extends Error { constructor(public reason: 'twice' | 'never') { super(reason === 'twice' ? 'That clock time happened twice, because clocks went back.' : 'That clock time never happened, because clocks went forward.'); } }

export interface Factor { label: string; pts: number; source: string }
export interface Transit extends Placed { house: number; fromMoon: number; good: boolean; blocked: string | null; bindu: number | null; active: boolean; text: string; source: string; looks: number[]; touches: string[]; role: string | null; why: string }
export type Area = 'Career' | 'Money' | 'Love' | 'Health';
export interface DayReading { day: string; ms: number; score: number; areas: Record<Area, number>; /** What moves each area away from the day as a whole. */ areaWhy: Record<Area, { label: string; pts: number }[]>; factors: Factor[]; panchang: Panchang; period: { lord: Graha; theme: string; house: number | null; rules: number[]; nature: number }[]; doing: string[]; avoid: string[]; practice: string; focus: Area; engine: string; formula: string }
export interface Limb { name: string; until: number }
export interface Panchang { tithi: Limb & { n: number; rikta: boolean }; nakshatra: Limb; yoga: Limb & { bad: boolean }; karana: Limb; dayLord: Graha; weekday: number; group: string; suits: string; phase: number }
export interface DayTimes { rise: number; set: number; rahu: [number, number]; abhijit: [number, number]; horas: { lord: Graha; start: number; end: number }[] }

const DRISHTI: Partial<Record<Graha, number[]>> = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [], Ketu: [] }; // BPHS 26, v2-5
const ACT: Record<Graha, string> = { Sun: 'puts a spotlight on', Moon: 'stirs feelings about', Mars: 'heats up and pushes', Mercury: 'brings talk, messages and thought to', Jupiter: 'expands and protects', Venus: 'sweetens and softens', Saturn: 'slows, tests and strengthens', Rahu: 'magnifies and unsettles', Ketu: 'loosens your grip on' };
const AREAS: Record<Area, { houses: number[]; planets: Graha[]; days: number[] }> = {
  Career: { houses: [10, 6], planets: ['Sun', 'Saturn', 'Mercury'], days: [0, 3, 4] }, Money: { houses: [2, 11], planets: ['Jupiter', 'Mercury', 'Venus'], days: [3, 4, 5] },
  Love: { houses: [7, 5], planets: ['Venus', 'Moon', 'Jupiter'], days: [1, 5] }, Health: { houses: [1, 6], planets: ['Sun', 'Mars', 'Moon'], days: [0, 2] },
};
const KARAKA: [string, string][] = [['Atmakaraka', 'the self and its deepest lesson'], ['Amatyakaraka', 'career and counsel'], ['Bhratrikaraka', 'siblings and courage'], ['Matrikaraka', 'mother and home'], ['Putrakaraka', 'children and creativity'], ['Gnatikaraka', 'rivals and obstacles'], ['Darakaraka', 'spouse and partners']];
const YOGINI: [string, number, string][] = [['Mangala', 1, 'fresh starts and good news'], ['Pingala', 2, 'effort and recognition'], ['Dhanya', 3, 'learning, money and helpers'], ['Bhramari', 4, 'movement and hard work'], ['Bhadrika', 5, 'friends, trade and skill'], ['Ulka', 6, 'pressure that asks for patience'], ['Siddha', 7, 'success and comfort'], ['Sankata', 8, 'tests that need a steady head']];

const clamp = (x: number) => Math.max(5, Math.min(97, Math.round(x))), soft = (x: number) => clamp(50 + 47 * Math.tanh((x - 50) / 47));
const lordNature = (asc: number, p: string) => { const [g, b] = NATURE[sign(asc)]; return g.includes(p) ? 1 : b.includes(p) ? -1 : 0; };

/** Deterministic: the same birth, settings and moment always give the same answer. Nothing here calls an AI. */
export function createEngine(eph: Ephemeris, settings: Settings) {
  const memo = new Map<number, Record<Graha, Placed>>();
  const place = (id: string, lon: number, speed: number): Placed => ({ id, lon, sign: sign(lon), nakshatra: NAKS[nak(lon)], pada: pada(lon), speed, retro: speed < 0 });
  const one = (ms: number, name: BodyName, aya = settings.ayanamsa) => { const b = eph.body(ms, name, settings.node); return place(name, norm(b.lon - eph.ayanamsa(ms, aya)), b.speed); };
  function positions(ms: number): Record<Graha, Placed> {
    let p = memo.get(ms);
    if (!p) { if (memo.size > 800) memo.clear(); memo.set(ms, (p = Object.fromEntries(NINE.map((n) => [n, one(ms, n)])) as Record<Graha, Placed>)); }
    return p;
  }
  const outer = (ms: number) => (['Uranus', 'Neptune'] as const).map((n) => one(ms, n));
  const lonOf = (ms: number, n: Graha) => one(ms, n).lon;

  function birthMoment(b: Birth): number {
    const r = toUtc(b.date, b.time ?? '12:00', b.place.zone);
    if (r.kind === 'ok') return r.ms;
    if (b.fold === undefined) throw new NeedsChoice(r.kind);
    return r.kind === 'twice' ? (b.fold ? r.second : r.first) : b.fold ? r.after : r.before;
  }
  /** Without a birth time there is no lagna, no houses and no ashtakavarga. Positions are for local noon and `range` says how far the Moon moved that day. */
  function natal(birth: Birth): Natal {
    const ms = birthMoment(birth), known = birth.time !== null && birth.certainty !== 'unknown', planets = positions(ms);
    const asc = known ? norm(eph.ascendant(ms, birth.place.lat, birth.place.lon) - eph.ayanamsa(ms, settings.ayanamsa)) : null;
    let bav: Natal['bav'] = null, sav: Natal['sav'] = null;
    if (asc !== null) {
      const from = [...SEVEN.map((p) => planets[p].sign), sign(asc)]; bav = {}; sav = Array(12).fill(0);
      for (const p of SEVEN) { const row: number[] = Array(12).fill(0); BAV[p].forEach((hs, i) => hs.split(' ').forEach((h) => { const s = (from[i] + +h - 1) % 12; row[s]++; sav![s]++; })); bav[p] = row; }
    }
    const day0 = at(birth.date, '00:00', birth.place.zone);
    return { birth, ms, ayanamsa: eph.ayanamsa(ms, settings.ayanamsa), asc, planets, outer: outer(ms), dasha: vimshottari(planets.Moon.lon, ms, settings.dashaYear), bav, sav, range: known ? null : { early: lonOf(day0, 'Moon'), late: lonOf(day0 + DAY, 'Moon') } };
  }

  function periodNow(n: Natal, ms: number) {
    const md = n.dasha.find((d) => d.end > ms) ?? n.dasha[n.dasha.length - 1], ad = md.subs.find((d) => d.end > ms) ?? md.subs[8], pd = split(ad).find((d) => d.end > ms) ?? split(ad)[8];
    return { md, ad, pd };
  }
  const rulesOf = (n: Natal, lord: string) => (n.asc === null ? [] : LORD.map((l, i) => (l === lord ? houseFrom(i, sign(n.asc!)) : 0)).filter(Boolean).sort((a, b) => a - b));

  function transits(n: Natal, ms: number): Transit[] {
    const now = positions(ms), moonSign = n.planets.Moon.sign, base = n.asc === null ? moonSign : sign(n.asc), per = periodNow(n, ms), lords = [per.md.lord, per.ad.lord, per.pd.lord];
    const h = Object.fromEntries(NINE.map((p) => [p, houseFrom(now[p].sign, moonSign)])) as Record<Graha, number>;
    return NINE.map((p) => {
      const t = now[p], fromMoon = h[p], good = fromMoon in GOOD[p], v = good ? GOOD[p][fromMoon] : 0, blocked = v ? (NINE.find((q) => q !== p && q !== EXEMPT[p] && h[q] === v) ?? null) : null;
      const house = houseFrom(t.sign, base), looks = (DRISHTI[p] ?? [7]).map((k) => ((house + k - 2) % 12) + 1), rules = rulesOf(n, p), role = lords.indexOf(p);
      const touches = NINE.flatMap((q) => {
        const b = n.planets[q], bh = houseFrom(b.sign, base), gap = Math.abs(norm(t.lon - b.lon + 180) - 180);
        return bh === house ? [gap < 5 ? `close to your birth ${q}, ${gap.toFixed(1)}° apart` : `in the same house as your birth ${q}`] : looks.includes(bh) ? [`aspects your birth ${q} in house ${bh}`] : [];
      });
      return { ...t, house, fromMoon, good: good && !blocked, blocked, bindu: n.bav?.[p]?.[t.sign] ?? null, active: !(p in DEC) || Math.floor((t.lon % 30) / 10) === DEC[p], text: EFFECT[p][fromMoon - 1], source: `Phaladeepika 26, v${VERSE[p]}`, looks, touches,
        role: role < 0 ? null : ['main dasha lord', 'sub-period lord', 'current sub-sub-period lord'][role],
        why: `${p} is crossing your ${ordinal(house)} house${n.asc === null ? ' from the Moon' : ''}, so tradition says it ${ACT[p]} ${HOUSES[house - 1]}.${rules.length ? ` It rules your ${rules.map(ordinal).join(' and ')} house, so it also brings in ${rules.map((r) => HOUSES[r - 1]).join('; and ')}.` : ''}` };
    });
  }

  // ---------- panchang ----------
  const phase = (ms: number) => norm(lonOf(ms, 'Moon') - lonOf(ms, 'Sun'));
  const total = (ms: number) => norm(lonOf(ms, 'Moon') + lonOf(ms, 'Sun'));
  /** When a steadily rising angle next crosses a multiple of `step`, to within a second. */
  function crossing(f: (ms: number) => number, step: number, ms: number): number {
    const k = Math.floor(f(ms) / step), same = (t: number) => Math.floor(f(t) / step) === k; let a = ms, b = ms;
    do { a = b; b += 3 * 3600000; } while (same(b));
    while (b - a > 500) { const m = (a + b) / 2; if (same(m)) a = m; else b = m; }
    return Math.round(b);
  }
  function panchang(ms: number, where: Place, ends = true): Panchang {
    const p = phase(ms), n = Math.floor(p / 12) + 1, y = Math.floor(total(ms) / SPAN), k = Math.floor(p / 6), m = nak(lonOf(ms, 'Moon')), g = GROUP.find((x) => x[2].includes(m))!;
    const until = (f: (t: number) => number, step: number) => (ends ? crossing(f, step, ms) : 0);
    // The Vedic weekday begins at sunrise, not at midnight.
    const day = localDay(ms, where.zone), rise = eph.sun(at(day, '00:00', where.zone), where.lat, where.lon, 'rise'), wd = (new Date(day).getUTCDay() + (rise !== null && ms < rise ? 6 : 0)) % 7;
    return {
      tithi: { n, name: n === 15 ? 'Purnima' : n === 30 ? 'Amavasya' : `${n < 15 ? 'Shukla' : 'Krishna'} ${TITHI[(n - 1) % 15]}`, rikta: [4, 9, 14].includes(n % 15), until: until(phase, 12) },
      nakshatra: { name: NAKS[m], until: until((t) => lonOf(t, 'Moon'), SPAN) }, yoga: { name: YOGAS[y], bad: BADYOGA.includes(y + 1), until: until(total, SPAN) },
      karana: { name: k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANA[(k - 1) % 7], until: until(phase, 6) },
      dayLord: DAYLORD[wd], weekday: wd, group: g[0], suits: g[1], phase: p,
    };
  }
  /** Null in places and seasons where the Sun does not rise or set. */
  function dayTimes(day: string, where: Place): DayTimes | null {
    const start = at(day, '00:00', where.zone), rise = eph.sun(start, where.lat, where.lon, 'rise'), set = rise && eph.sun(rise, where.lat, where.lon, 'set'), next = set && eph.sun(set, where.lat, where.lon, 'rise');
    if (!rise || !set || !next || set - rise > DAY) return null;
    const wd = new Date(day).getUTCDay(), part = (set - rise) / 8, seg = [8, 2, 7, 5, 6, 4, 3][wd] - 1, mid = (rise + set) / 2, half = (set - rise) / 30, first = HORA.indexOf(DAYLORD[wd]);
    const horas = Array.from({ length: 24 }, (_, i) => { const d = i < 12, len = d ? (set - rise) / 12 : (next - set) / 12, s = d ? rise + i * len : set + (i - 12) * len; return { lord: HORA[(first + i) % 7], start: s, end: s + len }; });
    return { rise, set, rahu: [rise + seg * part, rise + (seg + 1) * part], abhijit: [mid - half, mid + half], horas };
  }

  /** One reading per local day, fixed at local noon, so it does not drift while the day passes. Weights are ours, not the texts'. */
  function reading(n: Natal, day: string, where: Place): DayReading {
    const ms = at(day, '12:00', where.zone), tr = transits(n, ms), byName = Object.fromEntries(tr.map((t) => [t.id, t])) as Record<Graha, Transit>, pan = panchang(ms, where, false), per = periodNow(n, ms), factors: Factor[] = [];
    const add = (label: string, pts: number, source: string) => { if (pts) factors.push({ label, pts, source }); }, wd = pan.weekday, m = byName.Moon;
    const tara = TARA[(nak(m.lon) - nak(n.planets.Moon.lon) + 27) % 9];
    add(`${tara[0]} tara from your birth star`, tara[1], 'Muhurta tradition (tara bala)');
    add(`Moon in house ${m.fromMoon} from your Moon${m.blocked ? `, blocked by ${m.blocked}` : ''}: ${m.blocked ? 'mixed' : m.text}`, m.blocked ? 1 : m.good ? 10 : [4, 8, 12].includes(m.fromMoon) ? -10 : -5, 'Phaladeepika 26, v4 and v12');
    for (const [p, w] of [['Jupiter', 6], ['Saturn', 6], ['Mars', 4], ['Sun', 4], ['Mercury', 2], ['Venus', 3], ['Rahu', 3]] as [Graha, number][]) {
      const t = byName[p]; let pts = t.blocked ? 0 : t.good ? w : -w * 0.6;
      if (t.bindu !== null) pts += (t.bindu - 4) * 0.8;
      if (!t.active) pts *= 0.7;
      add(`${p} in house ${t.fromMoon} from your Moon${t.blocked ? `, blocked by ${t.blocked}` : ''}: ${t.blocked ? 'neutral' : t.text}${t.bindu !== null ? ` (${t.bindu} of 8 bindus)` : ''}`, Math.round(pts * 10) / 10, t.source + (t.bindu !== null ? '; BPHS 66' : ''));
    }
    if (n.sav) { const s = n.sav[m.sign]; add(`Moon crosses a sign with ${s} ashtakavarga points`, s > 30 ? 5 : s >= 28 ? 1 : s >= 25 ? -2 : -5, 'BPHS 72, v29'); }
    if (pan.yoga.bad) add(`${pan.yoga.name} yoga`, ['Vyatipata', 'Vaidhriti'].includes(pan.yoga.name) ? -6 : -3, 'Panchang tradition');
    if (pan.tithi.rikta || pan.tithi.n === 30) add(`${pan.tithi.name}: better for clearing than starting`, -4, 'Panchang tradition');
    if (n.asc !== null) add(`Current sub-sub-period of ${per.pd.lord}`, lordNature(n.asc, per.pd.lord) * 3, 'BPHS 34 and 47');
    const sum = 52 + factors.reduce((a, x) => a + x.pts, 0), ascHouse = n.asc === null ? 0 : houseFrom(m.sign, sign(n.asc)), areas = {} as Record<Area, number>, areaWhy = {} as DayReading['areaWhy'];
    for (const k of Object.keys(AREAS) as Area[]) {
      const a = AREAS[k], w: { label: string; pts: number }[] = [];
      if (a.houses.includes(m.fromMoon)) w.push({ label: `The Moon is in house ${m.fromMoon} from your birth Moon, a house of this area`, pts: 6 });
      if (a.houses.includes(ascHouse)) w.push({ label: `The Moon crosses your ${ordinal(ascHouse)} house, a house of this area`, pts: 7 });
      if (a.days.includes(wd)) w.push({ label: `The day belongs to ${pan.dayLord}, linked with this area`, pts: 4 });
      for (const p of a.planets) w.push({ label: `${p} ${byName[p].blocked ? `is blocked by ${byName[p].blocked}` : byName[p].good ? 'is well placed' : 'is not well placed'} from your birth Moon`, pts: byName[p].blocked ? 0 : byName[p].good ? 4 : -3 });
      areas[k] = soft(w.reduce((s, x) => s + x.pts, sum)); areaWhy[k] = w;
    }
    const score = soft(sum), tip = LORDTIP[pan.dayLord], avoid = [tip[1][0].toUpperCase() + tip[1].slice(1) + '.'];
    if (pan.karana.name === 'Vishti') avoid.push('New starts while Bhadra (Vishti karana) runs.');
    if (score < 45) avoid.push('Big launches and irreversible choices, if they can wait.');
    return {
      day, ms, score, areas, areaWhy, factors: factors.sort((x, y) => Math.abs(y.pts) - Math.abs(x.pts)), panchang: pan, avoid, practice: tip[2],
      period: [per.md, per.ad, per.pd].map((d) => ({ lord: d.lord, theme: PERIOD[d.lord], house: n.asc === null ? null : houseFrom(n.planets[d.lord].sign, sign(n.asc)), rules: rulesOf(n, d.lord), nature: n.asc === null ? 0 : lordNature(n.asc, d.lord) })),
      doing: [tip[0], `The Moon’s star is ${pan.nakshatra.name} (${pan.group.toLowerCase()}): it suits ${pan.suits}.`],
      focus: (Object.keys(areas) as Area[]).sort((a, b) => areas[b] - areas[a])[0], engine: `${ENGINE_VERSION}, ${eph.label} ${eph.version}`, formula: SCORE_VERSION,
    };
  }

  // ---------- systems kept apart from the daily score ----------
  function kp(ms: number, where: Place | null) {
    const a = eph.ayanamsa(ms, 'krishnamurti'), lords = (lon: number) => { const x = norm(lon), i0 = nak(x) % 9; let left = ((x % SPAN) / SPAN) * 120, i = 0; while (left >= DASHA[(i0 + i) % 9][1]) { left -= DASHA[(i0 + i) % 9][1]; i++; } return { sign: LORD[sign(x)], star: DASHA[i0][0], sub: DASHA[(i0 + i) % 9][0] }; };
    const cusps = where && eph.placidus(ms, where.lat, where.lon);
    return { planets: NINE.map((n) => ({ id: n, lon: one(ms, n, 'krishnamurti').lon, ...lords(one(ms, n, 'krishnamurti').lon) })), cusps: cusps ? cusps.map((c, i) => ({ house: i + 1, lon: norm(c - a), ...lords(c - a) })) : null };
  }
  const karakas = (n: Natal) => [...SEVEN].sort((a, b) => (n.planets[b].lon % 30) - (n.planets[a].lon % 30)).map((id, i) => ({ id, name: KARAKA[i][0], about: KARAKA[i][1] }));
  function yogini(n: Natal) {
    const m = n.planets.Moon.lon, first = (nak(m) + 11) % 8, year = settings.dashaYear * DAY; let start = n.ms - (YOGINI[first][1] * (m % SPAN) * year) / SPAN;
    return Array.from({ length: 24 }, (_, i) => { const [name, y, theme] = YOGINI[(first + i) % 8], r = { name, theme, start, end: start + y * year }; start = r.end; return r; });
  }
  /** Saturn over the 12th, 1st and 2nd sign from the birth Moon. */
  function sadeSati(n: Natal, from: number, to: number) {
    const ph = (t: number) => ({ 12: 'Rising', 1: 'Peak', 2: 'Setting' })[houseFrom(sign(lonOf(t, 'Saturn')), n.planets.Moon.sign)] ?? null, out: { phase: string; start: number; end: number }[] = []; let p = ph(from), s = from;
    for (let t = from + 6 * DAY; t <= to; t += 6 * DAY) { const q = ph(t); if (q !== p) { let a = t - 6 * DAY, b = t; while (b - a > 60000) { const m = (a + b) / 2; if (ph(m) === p) a = m; else b = m; } if (p) out.push({ phase: p, start: s, end: b }); p = q; s = b; } }
    if (p) out.push({ phase: p, start: s, end: to });
    return out;
  }
  function notes(n: Natal): { name: string; result: string; about: string; source: string }[] {
    const p = n.planets, asc = n.asc === null ? null : sign(n.asc), kendra = (a: number, b: number) => [1, 4, 7, 10].includes(houseFrom(a, b)), out: ReturnType<typeof notes> = [];
    if (asc !== null) for (const [id, name, own, gives] of [['Mars', 'Ruchaka', [0, 7, 9], 'courage, stamina and leadership'], ['Mercury', 'Bhadra', [2, 5], 'sharp intellect and speech'], ['Jupiter', 'Hamsa', [8, 11, 3], 'wisdom and good conduct'], ['Venus', 'Malavya', [1, 6, 11], 'charm, comfort and art'], ['Saturn', 'Sasa', [9, 10, 6], 'authority through discipline']] as [Graha, string, number[], string][])
      if (own.includes(p[id].sign) && kendra(p[id].sign, asc)) out.push({ name: `${name} yoga`, result: 'Present', about: `${id} is in its own or exalted sign in an angle from your lagna. It is linked with ${gives}.`, source: 'BPHS 75, v1-2' });
    if (kendra(p.Jupiter.sign, p.Moon.sign) || (asc !== null && kendra(p.Jupiter.sign, asc))) out.push({ name: 'Gaja Kesari', result: 'Possible', about: 'Jupiter stands in an angle from your Moon or lagna. The text also asks for strength conditions that are not checked here.', source: 'BPHS 36' });
    const bad = [1, 4, 7, 8, 12], l = asc === null ? null : houseFrom(p.Mars.sign, asc), m = houseFrom(p.Mars.sign, p.Moon.sign), yes = [l !== null && bad.includes(l) && 'lagna', bad.includes(m) && 'Moon'].filter(Boolean);
    out.push({ name: 'Mangal dosha', result: yes.length ? `Present from your ${yes.join(' and ')}` : 'Not present', about: `Mars is in house ${l === null ? '' : `${l} from your lagna and `}${m} from your Moon. Houses 1, 4, 7, 8 and 12 count. Some schools add 2. It is a matching convention, not a verdict on marriage.`, source: 'Common tradition, not checked in a text' });
    const side = SEVEN.filter((q) => norm(p[q].lon - p.Rahu.lon) < 180).length;
    out.push({ name: 'Kaal Sarp', result: side === 0 || side === 7 ? 'Present' : 'Not present', about: `${side} of 7 planets are on one side of the Rahu and Ketu line. It needs all 7.`, source: 'Later tradition, not found in the BPHS parts read' });
    return out;
  }
  /** Sign changes from `from` to `to`, found to the minute. The Moon is left out: it changes about every two days. */
  function ingresses(from: number, to: number) {
    const out: { id: Graha; ms: number; from: number; to: number }[] = [];
    for (const id of NINE) { if (id === 'Moon') continue;
      for (let t = from, s = sign(lonOf(t, id)); t < to; t += DAY) { const q = sign(lonOf(t + DAY, id)); if (q !== s) { let a = t, b = t + DAY; while (b - a > 30000) { const m = (a + b) / 2; if (sign(lonOf(m, id)) === s) a = m; else b = m; } if (b <= to) out.push({ id, ms: b, from: s, to: q }); s = q; } } }
    return out.sort((a, b) => a.ms - b.ms);
  }
  return { eph, settings, positions, outer, natal, periodNow, transits, panchang, dayTimes, reading, kp, karakas, yogini, sadeSati, notes, ingresses, offsetAt };
}
export type Engine = ReturnType<typeof createEngine>;
