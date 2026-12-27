// Birth-chart half of the timed-birth test. Plan: docs/PUBLIC_TEST_PLAN_NATAL.md. Copy to tests/unit/zz-natal.test.ts to run.
// OGDB=path/to/ogdb-time.csv OUT=result.json RUN=proof|real npx vitest run tests/unit/zz-natal.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { loadEphemeris } from '@/engine';
import { LORD } from '@/engine/tables';
import { norm, type Graha } from '@/engine/types';
import { houseFrom, sign, varga } from '@/engine/vedic';
import { random } from '@/lib/evaluate';

const SPORT = 'football-player cyclist athletics-competitor boxer american-football-player basketball-player rugby-union-player rugby-player tennis-player rugby-league-player motor-sports-competitor skier swimmer fencer sportsperson golfer rower baseball-player field-hockey-player weightlifter gymnast wrestler race-walker bowler basque-pelota-player volleyball-player sport-shooter equestrian mountaineer canoeist sport-sailer winter-sports-practitioner figure-skater judoka handball-player billard-player water-polo-player archer badminton-player diver modern-pentathlete table-tennis-player ice-hockey-player speed-skater rodeo-rider bobsledder';
const CODES: Record<string, string> = { military: 'military-personnel', sport: SPORT, writer: 'writer novelist poet fictional-writer factual-writer', journalist: 'journalist', priest: 'catholic-priest religious-leader', musician: 'musician composer singer opera-singer conductor pianist conductor-of-military-band', actor: 'actor', physician: 'physician', politician: 'politician', scientist: 'scientist mathematician physicist geophysicist astronomer naturalist chemist bacteriologist zoologist statistician computer-scientist' };
const NAMES = Object.keys(CODES), SETS = NAMES.map((k) => new Set(CODES[k].split(' '))), bit = (...g: string[]) => g.reduce((m, k) => m | (1 << NAMES.indexOf(k)), 0);
const G7: [string, number, Graha[]][] = [['V1 military, Mars', bit('military'), ['Mars']], ['V2 sport, Mars', bit('sport'), ['Mars']], ['V3 writers and journalists, Mercury', bit('writer', 'journalist'), ['Mercury']], ['V4 priests, Jupiter or Mercury', bit('priest'), ['Jupiter', 'Mercury']], ['V5 musicians and actors, Venus', bit('musician', 'actor'), ['Venus']], ['V6 physicians, Sun', bit('physician'), ['Sun']], ['V7 politicians, Sun or Jupiter', bit('politician'), ['Sun', 'Jupiter']]];
const WEST: [string, number, Graha][] = [['W1 sport, Mars zone', bit('sport'), 'Mars'], ['W2 scientists and physicians, Saturn zone', bit('scientist', 'physician'), 'Saturn'], ['W3 actors, Jupiter zone', bit('actor'), 'Jupiter'], ['W4 writers, Moon zone', bit('writer'), 'Moon']];
/** `hit` has one bit per rule; V8 uses `ten`, one bit per Vedic group whose planet stands in the 10th. */
interface Row { stratum: string; first: boolean; noId: boolean; label: number; hit: number; ten: number }
interface Out { rule: string; people: number; rate: number; chance: number; ratio: number; /** ordinary scatter of the ratio under shuffling */ scatter: number; p: number }

const R = Math.PI / 180;
/** Gauquelin sector 1 to 36, from rising, or 0 when the planet does not rise and set. */
export function sector(ms: number, lon: number, lat: number, place: { lat: number; lon: number }): number {
  const d = ms / 864e5 + 2440587.5 - 2451545, e = (23.4392911 - (0.0130042 * d) / 36525) * R, l = lon * R, b = lat * R;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / R, dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  const c = -Math.tan(place.lat * R) * Math.tan(dec); if (Math.abs(c) >= 1) return 0;
  const half = Math.acos(c) / R, h = norm(280.46061837 + 360.98564736629 * d + place.lon - ra), fromRise = norm(h + half);
  return fromRise < 2 * half ? 1 + Math.min(17, Math.floor((fromRise / (2 * half)) * 18)) : 19 + Math.min(17, Math.floor(((fromRise - 2 * half) / (360 - 2 * half)) * 18));
}
const ZONE = new Set([36, 1, 2, 3, 9, 10, 11, 12]);
const fnv = (s: string) => { let h = 0x811c9dc5; for (const x of new TextEncoder().encode(s)) h = Math.imul(h ^ x, 0x01000193) >>> 0; return h; };
const stamp = (s: string) => (/^\d{4}-\d\d-\d\d \d\d:\d\d(:\d\d)?$/.test(s) ? Date.parse(s.replace(' ', 'T') + (s.length === 16 ? ':00Z' : 'Z')) : NaN);
const offset = (s: string) => { const m = /^([+-])(\d\d):(\d\d)(?::(\d\d))?$/.exec(s); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 3600 + +m[3] * 60 + +(m[4] ?? 0)) * 1000 : NaN; };

/** Counts for one set of people against shuffles inside each stratum. */
function test(rows: Row[], labels: number[], seed: number, times: number, only?: { rules: number[]; mask: boolean[] }): Out[] {
  const masks = [...G7.map((g) => g[1]), 0, ...WEST.map((w) => w[1])], K = 12, by = new Map<string, number[]>(); rows.forEach((r, i) => by.set(r.stratum, [...(by.get(r.stratum) ?? []), i]));
  const groups = [...by.values()], extra = 1 << 20, lab = labels.map((l, i) => l | (only?.mask[i] ? extra : 0)), inSet = (l: number) => !only || (l & extra) !== 0;
  const count = (l: number[]) => { const c = new Float64Array(K); for (let i = 0; i < rows.length; i++) { const x = l[i], { hit, ten } = rows[i]; if (!x || !inSet(x)) continue; for (let k = 0; k < K; k++) { if (k === 7) { for (let g = 0; g < 7; g++) if (x & masks[g] && ten & (1 << g)) c[7]++; } else if (x & masks[k] && hit & (1 << k)) c[k]++; } } return c; };
  const n = masks.map((m, k) => lab.reduce((s, x) => s + (!inSet(x) ? 0 : k === 7 ? G7.filter((g) => x & g[1]).length : x & m ? 1 : 0), 0)), real = count(lab), sum = new Float64Array(K), sq = new Float64Array(K), high = new Float64Array(K), rnd = random(seed), cur = [...lab];
  for (let t = 0; t < times; t++) { for (const g of groups) for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), a = cur[g[i]]; cur[g[i]] = cur[g[j]]; cur[g[j]] = a; } const c = count(cur); for (let k = 0; k < K; k++) { sum[k] += c[k]; sq[k] += c[k] ** 2; if (c[k] >= real[k]) high[k]++; } }
  return [...G7.map((g) => g[0]), 'V8 all seven groups, planet in the 10th', ...WEST.map((w) => w[0])].map((rule, k) => ({ rule, people: n[k], rate: real[k] / n[k], chance: sum[k] / times / n[k], ratio: real[k] / (sum[k] / times), scatter: Math.sqrt(Math.max(0, sq[k] / times - (sum[k] / times) ** 2)) / (sum[k] / times), p: (1 + high[k]) / (times + 1) })).filter((_, k) => !only || only.rules.includes(k));
}
function decide(rows: Row[], labels: number[], seed: number, times: number) {
  const part = (f: boolean) => { const at = rows.flatMap((r, i) => (r.first === f ? [i] : [])); return test(at.map((i) => rows[i]), at.map((i) => labels[i]), seed + +f, times); }, a = part(true), b = part(false);
  const sorted = [...a].sort((x, y) => x.p - y.p); let cut = 0; sorted.forEach((x, i) => { if (x.p <= (0.05 * (i + 1)) / a.length) cut = x.p; });
  return a.map((x, k) => ({ rule: x.rule, look: x, check: b[k], passesLook: x.p <= cut, holds: x.p <= cut && x.ratio > 1 && b[k].ratio > 1 && b[k].p < 0.05 }));
}

it('natal', async () => {
  const eph = await loadEphemeris(), drop: Record<string, number> = {}, rows: Row[] = [], no = (why: string) => { drop[why] = (drop[why] ?? 0) + 1; };
  const lines = fs.readFileSync(process.env.OGDB!, 'utf8').split(/\r?\n/).filter(Boolean), head = lines[0].split(';'), col = (k: string) => head.indexOf(k), I = Object.fromEntries(['OGID', 'OCCU', 'GQID', 'DATE', 'TZO', 'DATE-UT', 'CY', 'LG', 'LAT'].map((k) => [k, col(k)]));
  for (const line of lines.slice(1)) {
    const f = line.split(';').map((x) => x.replace(/^"|"$/g, '')); if (f.length !== head.length) { no('broken row'); continue; }
    if (!f[I.LG] || !f[I.LAT] || !f[I.CY]) { no('no place'); continue; } if (!f[I.OCCU]) { no('no occupation'); continue; }
    const place = { lat: +f[I.LAT], lon: +f[I.LG] }, d = stamp(f[I.DATE]), u = stamp(f[I['DATE-UT']]), z = offset(f[I.TZO]); if (!(Math.abs(place.lat) < 66) || !(Math.abs(place.lon) <= 180)) { no('latitude'); continue; }
    const ms = Number.isNaN(u) ? d - z : u; if (Number.isNaN(ms)) { no(Number.isNaN(d) ? 'no usable time' : 'local time without offset'); continue; }
    if (!Number.isNaN(u) && !Number.isNaN(d)) { if (!Number.isNaN(z) ? Math.abs(d - z - u) > 180000 : Math.abs(d - u - place.lon * 240000) > 3 * 3600000) { no('times disagree'); continue; } }
    try { eph.body(ms, 'Sun', 'mean'); } catch { no('date outside the ephemeris files'); continue; }
    const aya = eph.ayanamsa(ms, 'lahiri'), body = Object.fromEntries((['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[]).map((p) => [p, eph.body(ms, p, 'mean')])) as Record<Graha, { lon: number; lat: number }>;
    const asc = sign(eph.ascendant(ms, place.lat, place.lon) - aya), lord = LORD[(asc + 9) % 12] as Graha, work = LORD[varga(9, body[lord].lon - aya)] as Graha; let hit = 0, ten = 0;
    G7.forEach(([, , ps], k) => { if (ps.includes(work)) hit |= 1 << k; if (ps.some((p) => houseFrom(sign(body[p].lon - aya), asc) === 10)) ten |= 1 << k; });
    WEST.forEach(([, , p], k) => { if (ZONE.has(sector(ms, body[p].lon, body[p].lat, place))) hit |= 1 << (8 + k); });
    const occ = f[I.OCCU].split('+'), year = new Date(ms).getUTCFullYear(); rows.push({ stratum: f[I.CY] + Math.floor(year / 5), first: fnv(f[I.OGID]) % 10 < 7, noId: !f[I.GQID], label: SETS.reduce((m, s, k) => m | (occ.some((o) => s.has(o)) ? 1 << k : 0), 0), hit, ten });
  }
  const real = rows.map((r) => r.label), by = new Map<string, number[]>(); rows.forEach((r, i) => by.set(r.stratum, [...(by.get(r.stratum) ?? []), i]));
  const mixed = (seed: number) => { const rnd = random(seed), l = [...real]; for (const g of by.values()) for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[g[i]], l[g[j]]] = [l[g[j]], l[g[i]]]; } return l; };
  const base = { usable: rows.length, dropped: drop, look: rows.filter((r) => r.first).length, strata: by.size, noId: rows.filter((r) => r.noId).length };
  let out: unknown;
  if (process.env.RUN === 'real') { const m = rows.map((r) => r.noId); out = { ...base, groups: Object.fromEntries(NAMES.map((k, i) => [k, real.filter((l) => l & (1 << i)).length])), result: decide(rows, real, 101, 5000), withoutGauquelinNumber: test(rows, real, 303, 5000, { rules: [8, 11], mask: m }) }; }
  else {
    let small = 0, all = 0, held = 0; for (let s = 0; s < 20; s++) for (const x of decide(rows, mixed(1000 + s), 5000 + s * 7, 300)) { small += +(x.look.p < 0.05) + +(x.check.p < 0.05); all += 2; held += +x.holds; }
    const l = mixed(77), rnd = random(78), mil = bit('military'); for (const g of by.values()) { const to = g.filter((i) => !(l[i] & mil) && rows[i].hit & 1); for (const i of g) if (l[i] & mil && !(rows[i].hit & 1) && rnd() < 0.15 && to.length) { const j = to.pop()!; [l[i], l[j]] = [l[j], l[i]]; } }
    out = { ...base, shuffled: { under05: small / all, tests: all, held }, planted: decide(rows, l, 9000, 1000).map((x) => ({ rule: x.rule, ratio: x.look.ratio, p: x.look.p, checkP: x.check.p, holds: x.holds })) };
  }
  fs.writeFileSync(process.env.OUT!, JSON.stringify(out, null, 1));
}, 600000);
