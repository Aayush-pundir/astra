import { type Past } from '@/engine/predict/backtest';
import { ask, eventOf } from '@/engine/predict/combine';
import { ctx, DAY, TOPIC_NAME, type Engine, type Natal, type Topic } from '@/engine/predict/core';
import { METHODS } from '@/engine/predict/methods';
import { shifted, USES } from '@/engine/predict/rectify';
import type { Guess } from '@/engine/predict/backtest';
import type { DataOf, Rec } from './records';
export type Claim = Rec<'claim'>;
export type Answer = DataOf<'verdict'>['answer'];
/** From age 12, or two years before the first event if that is later. Null when nothing can be tested. */
export function testRange(n: Natal, past: Past[], now: number): { from: number; to: number } | null { const first = Math.min(...past.filter((x) => x.ms < now).map((x) => x.ms)); return Number.isFinite(first) ? { from: Math.max(n.ms + 12 * 365.2425 * DAY, first - 2 * 365.2425 * DAY), to: now } : null; }
/** The same event said again for an overlapping time is one prediction, not two. The one locked first counts. */
export function distinct(claims: Claim[]): Claim[] {
  const out: Claim[] = []; for (const c of [...claims].sort((a, b) => a.data.lockedAt - b.data.lockedAt)) if (!out.some((o) => o.data.event === c.data.event && o.data.topic === c.data.topic && o.data.start <= c.data.end && c.data.start <= o.data.end)) out.push(c); return out;
}
export interface Tally { key: string; name: string; ended: number; happened: number; partly: number; no: number; open: number; aside: number; /** Mean part of the searched time that the windows covered. */ share: number }
export type By = 'topic' | 'method' | 'ahead';
const FAR = ['Less than 3 months ahead', '3 to 12 months ahead', 'More than a year ahead'];
const keys = (c: Claim, by: By): [string, string][] => { if (by === 'topic') return [[c.data.topic, TOPIC_NAME[c.data.topic as Topic] ?? c.data.topic]]; if (by === 'method') return c.data.methods.map((m) => [m, METHODS.find((x) => x.id === m)?.name ?? m]); const d = (Date.parse(c.data.start) - c.data.lockedAt) / DAY, k = d < 91 ? 0 : d < 366 ? 1 : 2; return [[String(k), FAR[k]]]; };
/** Counts only what has ended. A person's own answers are counted as given. */
export function tally(claims: Claim[], said: Map<string, Answer>, today: string, by: By = 'topic'): Tally[] {
  const out = new Map<string, Tally>(); for (const c of distinct(claims)) { if (c.data.end >= today) continue; for (const [key, name] of keys(c, by)) { const t = out.get(key) ?? { key, name, ended: 0, happened: 0, partly: 0, no: 0, open: 0, aside: 0, share: 0 }, a = said.get(c.id); t.ended++; t.share += c.data.share; if (!a) t.open++; else if (a === 'happened' || a === 'partly' || a === 'no') t[a]++; else t.aside++; out.set(key, t); } }
  return [...out.values()].map((t) => ({ ...t, share: t.share / t.ended })).sort((a, b) => b.ended - a.ended || (a.name < b.name ? -1 : 1));
}
/** The person's own guesses, with "partly" counted as no, so the test stays strict. One guess covers all the dates locked together, so it counts once. */
export const guesses = (claims: Claim[], said: Map<string, Answer>, today: string): Guess[] => { const l = distinct(claims).filter((c) => c.data.guess !== null); return [...new Set(l.map((c) => c.data.batch))].flatMap((b) => { const g = l.filter((c) => c.data.batch === b), a = g.map((c) => (c.data.end < today ? said.get(c.id) : undefined)), hit = a.includes('happened'); return hit || a.every((x) => x === 'partly' || x === 'no') ? [{ p: g[0].data.guess!, hit }] : []; }); };
export const eventName = (c: Claim) => eventOf(c.data.event)?.name ?? TOPIC_NAME[c.data.topic as Topic] ?? c.data.topic;
/** Which methods point at each event for the birth time moved by some minutes. */
export function support(e: Engine, n: Natal, minutes: number, past: Past[], from: number, to: number): Map<string, string[]> {
  const c = ctx(e, shifted(e, n, minutes)), off = METHODS.map((m) => m.id).filter((id) => !USES.includes(id));
  return new Map(past.filter((x) => x.ms >= from && x.ms < to).map((x) => [x.id, ask(c, x.topic, from, to, off).filter((s) => !s.silent && s.slices.some((q) => q.on && q.from <= x.ms && q.to > x.ms)).map((s) => s.method.name)]));
}
