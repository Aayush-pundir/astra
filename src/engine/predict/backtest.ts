import { ask, spans, type Said } from './combine';
import { type Ctx, type Topic } from './core';
import { METHODS } from './methods';
export interface Past { id: string; ms: number; topic: Topic }
export const TEST = { version: 'test 1', minimum: 8, early: 0.6 } as const;
/** Chance of at least `k` hits when event i has chance p[i] on a random day. Exact, no bell curve. */
export function tail(p: number[], k: number): number { let d = [1]; for (const q of p) { const e = Array(d.length + 1).fill(0) as number[]; d.forEach((x, i) => { e[i] += x * (1 - q); e[i + 1] += x * q; }); d = e; } return Math.min(1, d.slice(k).reduce((a, b) => a + b, 0)); }
/** Wilson interval for a share, 95%. */
export function interval(k: number, n: number): [number, number] { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + (z * z) / n, m = p + (z * z) / (2 * n), s = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, (m - s) / d), Math.min(1, (m + s) / d)]; }
export interface Row { id: string; name: string; n: number; hits: number; /** Hits expected if events fell on random days. */ expected: number; p: number; holds: boolean }
export interface Tested { rows: Row[]; from: number; to: number; events: number; state: 'few' | 'done' }
const count = (said: Said, ms: number) => said.slices.some((s) => s.on && s.from <= ms && s.to > ms);
/** Did a method point at the right subject on the day an event happened, more often than on other days? The rule set is fixed first, events come second. */
export function backtest(c: Ctx, past: Past[], from: number, to: number, off: readonly string[] = [], minimum: number = TEST.minimum): Tested {
  const inside = past.filter((e) => e.ms >= from && e.ms < to), topics = [...new Set(inside.map((e) => e.topic))], said = new Map(topics.map((t) => [t, ask(c, t, from, to, off)])), rows: Row[] = [];
  METHODS.forEach((m, i) => { const mine = inside.filter((e) => !said.get(e.topic)![i].silent); if (!mine.length) return; const p = mine.map((e) => said.get(e.topic)![i].share), hits = mine.filter((e) => count(said.get(e.topic)![i], e.ms)).length; rows.push({ id: m.id, name: m.name, n: mine.length, hits, expected: p.reduce((a, b) => a + b, 0), p: tail(p, hits), holds: false }); });
  // All methods together: at least two separate clocks at the same time.
  const two = topics.map((t) => [t, spans(said.get(t)!, from, to).filter((s) => s.families.length >= 2)] as const), get = (t: Topic) => two.find((x) => x[0] === t)![1];
  if (inside.length) { const p = inside.map((e) => get(e.topic).reduce((a, s) => a + s.to - s.from, 0) / (to - from)), hits = inside.filter((e) => get(e.topic).some((s) => s.from <= e.ms && s.to > e.ms)).length; rows.push({ id: 'two', name: 'Two or more clocks together', n: inside.length, hits, expected: p.reduce((a, b) => a + b, 0), p: tail(p, hits), holds: false }); }
  const s = [...rows].filter((r) => r.n >= minimum).sort((a, b) => a.p - b.p); let last = -1; s.forEach((r, i) => { if (r.p <= (0.05 * (i + 1)) / s.length) last = i; }); s.forEach((r, i) => { r.holds = i <= last; }); return { rows, from, to, events: inside.length, state: inside.length < minimum ? 'few' : 'done' };
}
export interface Choice { state: 'few' | 'keep' | 'change'; off: string[]; early: Tested; late: Tested; why: string }
/** Chooses on the earlier events and checks on the later ones, which played no part in choosing. The simple model stays unless the check supports the change. */
export function choose(c: Ctx, past: Past[], from: number, to: number): Choice {
  const s = [...past].filter((e) => e.ms >= from && e.ms < to).sort((a, b) => a.ms - b.ms), k = Math.floor(s.length * TEST.early), a = s.slice(0, k), b = s.slice(k), mid = b.length ? b[0].ms : to, early = backtest(c, a, from, mid), late = backtest(c, b, mid, to), base = { early, late, off: [] as string[] };
  if (a.length < TEST.minimum || b.length < TEST.minimum) return { ...base, state: 'few', why: `Choosing needs at least ${TEST.minimum} earlier and ${TEST.minimum} later events. You have ${a.length} and ${b.length}.` };
  const good = early.rows.filter((r) => r.holds && r.id !== 'two').map((r) => r.id), held = good.filter((id) => { const r = late.rows.find((x) => x.id === id); return !!r && r.hits > r.expected && r.p < 0.05; });
  if (!held.length) return { ...base, state: 'keep', why: 'No method did better than chance on both the earlier and the later events. All methods stay, side by side.' };
  return { ...base, state: 'change', off: METHODS.map((m) => m.id).filter((id) => !held.includes(id)), why: 'These methods did better than chance on both halves. One person’s life is still a small sample.' };
}
export interface Guess { p: number; hit: boolean }
/** How well stated chances matched what happened. Lower Brier and log loss are better. */
export function calibration(g: Guess[]) {
  if (!g.length) return null; const n = g.length, base = g.filter((x) => x.hit).length / n, clip = (p: number) => Math.min(0.99, Math.max(0.01, p)), brier = g.reduce((a, x) => a + (x.p - +x.hit) ** 2, 0) / n, loss = -g.reduce((a, x) => a + Math.log(x.hit ? clip(x.p) : 1 - clip(x.p)), 0) / n;
  return { n, brier, loss, base: base * (1 - base), bins: [0, 0.2, 0.4, 0.6, 0.8].map((lo) => { const q = g.filter((x) => Math.min(4, Math.floor(x.p * 5 + 1e-9)) === Math.round(lo * 5)); return { lo, n: q.length, said: q.length ? q.reduce((a, x) => a + x.p, 0) / q.length : null, came: q.length ? q.filter((x) => x.hit).length / q.length : null }; }) };
}
