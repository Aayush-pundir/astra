import { EVENTS, keep, mean, RULES_VERSION, type Ctx, type Family, type Method, type Slice, type Topic } from './core';
import { METHODS, silent } from './methods';
export interface Said { method: Method; silent: string | null; slices: Slice[]; /** Share of the time asked about in which this method points at the subject. A method that always points says nothing. */ share: number }
/** Every method on its own. Nothing is mixed here. */
export function ask(c: Ctx, topic: Topic, from: number, to: number, off: readonly string[] = []): Said[] {
  return METHODS.map((method) => { const why = off.includes(method.id) ? 'You switched it off.' : silent(c, method, topic), slices = why ? [] : keep(c, `run ${method.id} ${topic} ${from} ${to}`, () => method.run(c, topic, from, to)); return { method, silent: why ?? (slices.length ? null : 'It has nothing to say for this time.'), slices, share: slices.filter((s) => s.on).reduce((a, s) => a + s.to - s.from, 0) / (to - from) }; });
}
export interface Span { from: number; to: number; /** Clocks that point at the subject here. Methods of one family count once. */ families: Family[]; methods: string[]; tone: -1 | 0 | 1 }
export function spans(said: Said[], from: number, to: number): Span[] {
  const live = said.filter((s) => !s.silent), edge = [...new Set([from, to, ...live.flatMap((s) => s.slices.filter((x) => x.on).flatMap((x) => [x.from, x.to]))])].filter((t) => t >= from && t <= to).sort((a, b) => a - b), at = live.map(() => 0), out: Span[] = [];
  for (let i = 0; i + 1 < edge.length; i++) { const m = (edge[i] + edge[i + 1]) / 2, on = live.flatMap((s, k) => { while (at[k] < s.slices.length - 1 && s.slices[at[k]].to <= m) at[k]++; const x = s.slices[at[k]]; return x?.on && x.from <= m && x.to > m ? [{ id: s.method.id, family: s.method.family, tone: x.tone }] : []; }), families = [...new Set(on.map((x) => x.family))]; out.push({ from: edge[i], to: edge[i + 1], families, methods: on.map((x) => x.id), tone: mean(families.map((f) => mean(on.filter((x) => x.family === f).map((x) => x.tone)))) }); } return out;
}
export interface Window { from: number; to: number; best: { from: number; to: number }; methods: string[]; families: Family[]; tone: -1 | 0 | 1 }
export interface Prediction {
  topic: Topic; from: number; to: number; said: Said[]; state: 'window' | 'nothing' | 'missing'; why: string;
  /** Number of separate clocks that had to agree, and how many could speak. */ need: number; speaking: number; /** Share of the whole time that lies inside the windows. The chance of a hit for an event on a random day. */ share: number;
  windows: Window[]; earliest: Window | null; strongest: Window | null; latest: Window | null; rules: string;
}
const DAY = 864e5;
/** Looks for the times on which the most separate clocks agree. Agreement is shown as a count. It is not proof, and no chance of the event is claimed. */
export function predict(c: Ctx, topic: Topic, from: number, to: number, off: readonly string[] = []): Prediction {
  const said = ask(c, topic, from, to, off), live = said.filter((s) => !s.silent), speaking = new Set(live.map((s) => s.method.family)).size, none = { topic, from, to, said, need: 0, speaking, share: 0, windows: [], earliest: null, strongest: null, latest: null, rules: RULES_VERSION };
  if (c.n.asc === null && speaking < 2) return { ...none, state: 'missing', why: 'Most methods need a birth time. Without it, no time is given.' }; if (speaking < 2) return { ...none, state: 'missing', why: 'Fewer than two separate methods can speak, so no time is given.' };
  const all = spans(said, from, to), top = Math.max(0, ...all.map((s) => s.families.length)), wide = (k: number) => all.filter((s) => s.families.length >= k).reduce((a, s) => a + s.to - s.from, 0); let need = top; while (need > 2 && wide(need) < 0.04 * (to - from)) need--;
  if (need < 2) return { ...none, state: 'nothing', why: 'No two separate methods point at this subject at the same time.' };
  const joined: Span[][] = []; for (const s of all) { if (s.families.length < need) continue; const last = joined.at(-1); if (last && s.from - last.at(-1)!.to < 10 * DAY) last.push(s); else joined.push([s]); }
  const windows = joined.map((g): Window => { const best = [...g].sort((a, b) => b.families.length - a.families.length || b.to - b.from - (a.to - a.from))[0]; return { from: g[0].from, to: g.at(-1)!.to, best: { from: best.from, to: best.to }, methods: best.methods, families: best.families, tone: best.tone }; }).filter((w) => w.to - w.from > 3 * DAY), share = windows.reduce((a, w) => a + w.to - w.from, 0) / (to - from);
  if (!windows.length) return { ...none, need, state: 'nothing', why: 'The methods meet only for a day or two, which is too little to say anything.' };
  if (share > 0.5) return { ...none, need, share, state: 'nothing', why: 'The methods point at this subject more than half of the time, so any date would seem right. No time is given.' };
  const strongest = [...windows].sort((a, b) => b.families.length - a.families.length || a.from - b.from)[0]; return { ...none, need, share, windows, state: 'window', why: '', earliest: windows[0], strongest, latest: windows.at(-1)! };
}
export const eventOf = (id: string) => EVENTS.find((e) => e.id === id);
/** Main reasons on both sides at one moment, grouped by method. */
export const reasonsAt = (said: Said[], ms: number) => said.filter((s) => !s.silent).map((s) => ({ method: s.method, slice: s.slices.find((x) => x.from <= ms && x.to > ms) })).filter((x): x is { method: Method; slice: Slice } => !!x.slice);
