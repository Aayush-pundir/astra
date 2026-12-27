import { alive, type Book, type DataOf } from './records';
/**
 * Self-test, fixed before any data was seen (docs/TEST_STRATEGY.md). Do not tune these numbers to a result.
 * Question: does the locked daily score relate to how the person rates the day, beyond chance?
 */
export const PLAN = { version: 'plan 1', minimum: 90, shuffles: 2000, randomCharts: 200, beat: 0.95 } as const;
export interface Pair { day: string; score: number; rating: number }

/** Counts only days that were locked before they began, hidden from the person, and rated without looking. */
export function eligible(book: Book, dayStart: (d: string) => number): { pairs: Pair[]; rated: number; seen: number; unlocked: number } {
  const pred = new Map<string, DataOf<'pred'>>(), looked = new Set(alive(book, 'seen').map((r) => r.day)), pairs: Pair[] = []; let rated = 0, seen = 0, unlocked = 0;
  // Corrected birth details lock a new reading. For each day the last one locked before it began counts.
  for (const r of alive(book, 'pred')) { const was = pred.get(r.day!); if (r.data.lockedAt < dayStart(r.day!) && (!was || r.data.lockedAt > was.lockedAt)) pred.set(r.day!, r.data); }
  for (const r of alive(book, 'rating')) { rated++; const p = pred.get(r.day!); if (!p) { unlocked++; continue; } if (!r.data.hidden || r.data.seen || looked.has(r.day)) { seen++; continue; } pairs.push({ day: r.day!, score: p.score, rating: r.data.value }); }
  return { pairs: pairs.sort((a, b) => (a.day < b.day ? -1 : 1)), rated, seen, unlocked };
}
export function ranks(x: number[]): number[] { const i = x.map((v, k) => [v, k]).sort((a, b) => a[0] - b[0]), out = Array<number>(x.length); for (let a = 0; a < i.length; ) { let b = a; while (b < i.length && i[b][0] === i[a][0]) b++; for (let k = a; k < b; k++) out[i[k][1]] = (a + b + 1) / 2; a = b; } return out; }
/** Spearman rank correlation. Null when one side never varies. */
export function spearman(x: number[], y: number[]): number | null {
  const a = ranks(x), b = ranks(y), m = (x.length + 1) / 2; let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { ab += (a[i] - m) * (b[i] - m); aa += (a[i] - m) ** 2; bb += (b[i] - m) ** 2; } return aa && bb ? ab / Math.sqrt(aa * bb) : null;
}
export function random(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Shuffles whole weeks, because neighbouring days resemble each other. */
export function weekShuffle(x: number[], y: number[], n: number, seed = 1): number | null {
  const real = spearman(x, y); if (real === null) return null; const r = random(seed), w: number[][] = []; for (let i = 0; i < y.length; i += 7) w.push(y.slice(i, i + 7)); let hit = 0;
  for (let k = 0; k < n; k++) { for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } if (Math.abs(spearman(x, w.flat()) ?? 0) >= Math.abs(real) - 1e-12) hit++; }
  return (hit + 1) / (n + 1);
}
export type Verdict = { state: 'counting'; have: number; need: number } | { state: 'done'; n: number; rho: number; p: number; beats: number; found: boolean };
/** `charts` gives the scores that random birth charts would have produced for the same days. */
export function judge(pairs: Pair[], charts: (days: string[], n: number) => number[][]): Verdict {
  if (pairs.length < PLAN.minimum) return { state: 'counting', have: pairs.length, need: PLAN.minimum };
  const x = pairs.map((p) => p.score), y = pairs.map((p) => p.rating), rho = spearman(x, y) ?? 0, p = weekShuffle(x, y, PLAN.shuffles) ?? 1, others = charts(pairs.map((q) => q.day), PLAN.randomCharts).map((s) => spearman(s, y) ?? 0), beats = others.filter((o) => o < rho).length / others.length;
  return { state: 'done', n: pairs.length, rho, p, beats, found: rho > 0 && p < 0.05 && beats >= PLAN.beat };
}

// ---------- links between habits ----------
export interface Link { a: string; b: string; n: number; rho: number; p: number; holds: boolean }
/** Only days with both entries are used. False discoveries are controlled across all links tested (Benjamini and Hochberg, 5%). */
export function links(series: Record<string, (number | null)[]>, pairs: [string, string][], minimum = 14): { tested: Link[]; waiting: { a: string; b: string; n: number }[] } {
  const tested: Link[] = [], waiting: { a: string; b: string; n: number }[] = [];
  for (const [a, b] of pairs) { const both = series[a].map((v, i) => [v, series[b][i]] as const).filter((q): q is readonly [number, number] => q[0] !== null && q[1] !== null); if (both.length < minimum) { waiting.push({ a, b, n: both.length }); continue; } const x = both.map((q) => q[0]), y = both.map((q) => q[1]), rho = spearman(x, y), p = weekShuffleOrDays(x, y); if (rho !== null && p !== null) tested.push({ a, b, n: both.length, rho, p, holds: false }); }
  const s = [...tested].sort((q, r) => q.p - r.p); let cut = -1; s.forEach((q, i) => { if (q.p <= (0.05 * (i + 1)) / s.length) cut = i; }); s.forEach((q, i) => { q.holds = i <= cut; });
  return { tested, waiting };
}
/** Few weeks cannot be shuffled in many ways, so short series shift one side in a circle, which also keeps neighbours together. */
function weekShuffleOrDays(x: number[], y: number[]): number | null { if (x.length >= 56) return weekShuffle(x, y, 1000); const real = spearman(x, y); if (real === null) return null; let hit = 0; for (let k = 1; k < y.length; k++) if (Math.abs(spearman(x, [...y.slice(k), ...y.slice(0, k)]) ?? 0) >= Math.abs(real) - 1e-12) hit++; return (hit + 1) / y.length; }
