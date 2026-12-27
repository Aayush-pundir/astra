import { localDay, offsetAt } from '../time';
import { varga } from '../vedic';
import { ask } from './combine';
import { ctx, DAY, norm, sign, type Ctx, type Engine, type Natal } from './core';
import { random } from '@/lib/evaluate';
import type { Past } from './backtest';
/** The same birth, moved by some minutes. The original is never touched. */
export function shifted(e: Engine, n: Natal, minutes: number): Natal { const ms = n.ms + minutes * 60000, z = n.birth.place.zone, clock = new Date(ms + offsetAt(ms, z)).toISOString().slice(11, 16); return e.natal({ ...n.birth, date: localDay(ms, z), time: clock, certainty: 'exact' }); }
/** Days by which a main period moves. Compared with the period of the same ruler, because the first ruler itself can change. */
const slip = (n: Natal, m: Natal) => { const p = m.dasha[1], near = n.dasha.filter((q) => q.lord === p.lord).map((q) => p.start - q.start); return Math.round(near.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)) / DAY); };
export interface Shift { minutes: number; clock: string; asc: number; ascMove: number; d9: number; d10: number; d60: number; dashaDays: number; changed: string[] }
/** What moves when the clock time moves. Dates of the dasha move with the Moon. */
export function sensitivity(e: Engine, n: Natal, list = [-30, -15, -10, -5, -2, 2, 5, 10, 15, 30]): Shift[] {
  if (n.asc === null) return []; return list.map((minutes) => { const m = shifted(e, n, minutes), a = m.asc!, changed: string[] = []; if (sign(a) !== sign(n.asc!)) changed.push('rising sign'); for (const v of [9, 10, 60]) if (varga(v, a) !== varga(v, n.asc!)) changed.push(`D${v}`); if (m.dasha[0].lord !== n.dasha[0].lord) changed.push('first dasha'); return { minutes, clock: m.birth.time!, asc: a, ascMove: norm(a - n.asc! + 180) - 180, d9: varga(9, a), d10: varga(10, a), d60: varga(60, a), dashaDays: slip(n, m), changed }; });
}
/** Only methods whose dates move with the birth minute. The rest would add noise. */
export const USES = ['vimshottari', 'chara', 'kp', 'annual', 'profection', 'progression', 'arc', 'return'];
export const RECT = { version: 'birth time 1', minimum: 6, shuffles: 200 } as const;
export interface Candidate { minutes: number; clock: string; asc: number; z: number }
export interface Rectified { state: 'few' | 'none' | 'signal'; why: string; candidates: Candidate[]; top: Candidate | null; p: number | null; /** Share of left-out rounds in which the best time stayed within two steps. */ stable: number | null; used: string[]; from: number; to: number }
type Grid = { on: Map<string, { from: number; to: number }[]>; share: Map<string, number> };
/** Compares nearby birth times by how well dated events fall into their periods, then asks how often random dates would look as good. */
export function* rectify(e: Engine, n: Natal, past: Past[], now: number, reach = 60, step = 4): Generator<number, Rectified> {
  const from = Math.max(n.ms + 12 * 365 * DAY, Math.min(...past.map((x) => x.ms), now) - 2 * 365 * DAY), to = now, ev = past.filter((x) => x.ms >= from && x.ms < to), used = ev.map((x) => x.id), none = { candidates: [], top: null, p: null, stable: null, used, from, to };
  if (n.asc === null && n.birth.time === null) return { ...none, state: 'few', why: 'Enter an approximate birth time first. A whole day is too wide to search.' };
  if (ev.length < RECT.minimum) return { ...none, state: 'few', why: `At least ${RECT.minimum} dated events are needed. You have ${ev.length}.` };
  const topics = [...new Set(ev.map((x) => x.topic))], mins: number[] = []; for (let m = -reach; m <= reach; m += step) mins.push(m);
  const grids: Grid[] = [], people: Natal[] = []; for (const m of mins) { const p = shifted(e, n, m), c: Ctx = ctx(e, p), g: Grid = { on: new Map(), share: new Map() }; for (const t of topics) for (const s of ask(c, t, from, to, OFF)) { if (s.silent) continue; const key = `${t} ${s.method.family}`, list = g.on.get(key) ?? []; list.push(...s.slices.filter((x) => x.on)); g.on.set(key, list); } for (const [k, list] of g.on) { list.sort((a, b) => a.from - b.from); let end = from, sum = 0; for (const s of list) { if (s.to > end) { sum += s.to - Math.max(end, s.from); end = s.to; } } g.share.set(k, sum / (to - from)); } people.push(p); grids.push(g); yield (0.7 * grids.length) / mins.length; }
  const score = (g: Grid, list: { ms: number; topic: string }[]) => { let s = 0, v = 0; for (const x of list) for (const [k, q] of g.on) { if (!k.startsWith(`${x.topic} `)) continue; const p = g.share.get(k)!; if (p <= 0 || p >= 1) continue; s += (q.some((w) => w.from <= x.ms && w.to > x.ms) ? 1 : 0) - p; v += p * (1 - p); } return v ? s / Math.sqrt(v) : 0; };
  const best = (list: { ms: number; topic: string }[]) => { let k = 0, z = -9; grids.forEach((g, i) => { const x = score(g, list); if (x > z) { z = x; k = i; } }); return { k, z }; }, real = best(ev), r = random(7); let beat = 0; for (let i = 0; i < RECT.shuffles; i++) { if (best(ev.map((x) => ({ topic: x.topic, ms: from + r() * (to - from) }))).z >= real.z) beat++; if (i % 20 === 0) yield 0.7 + (0.25 * i) / RECT.shuffles; }
  const p = (beat + 1) / (RECT.shuffles + 1), stay = ev.filter((_, i) => Math.abs(best(ev.filter((__, j) => j !== i)).k - real.k) <= 2).length / ev.length, candidates = grids.map((g, i): Candidate => ({ minutes: mins[i], clock: people[i].birth.time!, asc: people[i].asc!, z: score(g, ev) })), top = candidates[real.k];
  if (p >= 0.05 || stay < 0.7) return { ...none, state: 'none', candidates, top, p, stable: stay, why: p >= 0.05 ? 'Random dates fit just as well, so your events do not point at any one time.' : 'The best time jumps when one event is left out, so it is not safe to use.' };
  return { ...none, state: 'signal', candidates, top, p, stable: stay, why: 'Your events fit this time better than random dates do. It is still an estimate, not a proof.' };
}
const OFF = ['gochar', 'releasing', 'outer', 'number'];
