import { SIGNS, type Engine, type Natal } from '@/engine/vedic';
import { eventOf } from '@/engine/predict/combine';
import { addDays } from '@/engine/time';
import { alive, sumDay, type Book, type DataOf, type Kind, type Rec } from './records';
import { month, txns } from './money';
const gap = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// ---------- goals ----------
export const HORIZONS = [[31, '1 month'], [92, '3 months'], [183, '6 months'], [366, '1 year'], [1096, '3 years'], [1827, '5 years']] as const;
export const horizon = (due: string | null, today: string) => (!due ? 'No date' : gap(today, due) < 0 ? 'Past its date' : (HORIZONS.find(([d]) => gap(today, due) <= d)?.[1] ?? 'Later'));
/** Measured only when the person set a start and a target and recorded a value. Otherwise null, never an estimate. */
export function progress(book: Book, g: Rec<'goal'>): { value: number; share: number; at: string } | null {
  const m = alive(book, 'mark').filter((x) => x.data.goal === g.id).at(-1), { start, target } = g.data; if (!m || start === null || target === null || start === target) return null; return { value: m.data.value, share: Math.max(0, Math.min(1, (m.data.value - start) / (target - start))), at: m.day! };
}
// ---------- what needs a look ----------
export type Cause = 'payment' | 'document' | 'birthday' | 'person' | 'goal' | 'decision' | 'forecast' | 'cards' | 'note' | 'work' | 'memory' | 'period';
export interface Item { key: string; cause: Cause; text: string; why: string; href: string; day: string; urgent: boolean }
const nextBirthday = (md: string, today: string) => { const y = +today.slice(0, 4), real = (k: number) => (md === '02-29' && new Date(Date.UTC(k, 1, 29)).getUTCMonth() !== 1 ? `${k}-02-28` : `${k}-${md}`); return real(y) >= today ? real(y) : real(y + 1); };
/** Every line comes from a record and names it. Nothing is ranked by the chart. */
export function inbox(book: Book, today: string): Item[] {
  const out: Item[] = [], add = (cause: Cause, id: string, day: string, text: string, why: string, href: string, urgent = false) => out.push({ key: `${cause}-${id}-${day}`, cause, text, why, href, day, urgent }), when = (d: string) => { const n = gap(today, d); return n < 0 ? `${-n} days ago` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; };
  for (const b of alive(book, 'bill')) if (gap(today, b.data.due) <= 7) add('payment', b.id, b.data.due, b.data.name, `Payment due ${when(b.data.due)}`, '/money', b.data.due <= today);
  for (const d of alive(book, 'doc')) if (d.data.expiry && gap(today, d.data.expiry) <= 45) add('document', d.id, d.data.expiry, d.data.name, `Ends ${when(d.data.expiry)}`, '/vault', gap(today, d.data.expiry) <= 7);
  for (const p of alive(book, 'person')) { if (/^\d\d-\d\d$/.test(p.data.birthday)) { const n = nextBirthday(p.data.birthday, today); if (gap(today, n) <= 7) add('birthday', p.id, n, p.data.name, `Birthday ${when(n)}`, '/people'); } if (p.data.every) { const last = alive(book, 'touch').filter((t) => t.data.person === p.id).at(-1)?.day; const due = last ? addDays(last, p.data.every) : null; if (due && due <= today) add('person', p.id, due, p.data.name, `Last contact noted ${when(last!)}`, '/people'); } }
  for (const g of alive(book, 'goal')) if (!g.data.done && g.data.due && gap(today, g.data.due) <= 7) add('goal', g.id, g.data.due, g.data.title, `Goal date ${when(g.data.due)}`, '/direction');
  for (const d of alive(book, 'decision')) if (d.data.check && !d.data.outcome && d.data.check <= today) add('decision', d.id, d.data.check, d.data.title, 'You asked to look back at this decision', '/direction');
  const said = new Set(alive(book, 'verdict').map((v) => v.data.forecast)); for (const f of alive(book, 'forecast')) if (f.data.end < today && !said.has(f.id)) add('forecast', f.id, f.data.end, f.data.question, 'Its time is over. What happened?', '/forecasts');
  const over = new Set<string>(); for (const c of alive(book, 'claim')) if (c.data.end < today && !said.has(c.id) && !over.has(c.data.batch)) { over.add(c.data.batch); add('forecast', c.data.batch, c.data.end, eventOf(c.data.event)?.name ?? c.data.topic, 'A locked time is over. What happened?', '/proof'); }
  const cards = alive(book, 'card').filter((c) => c.data.due <= today); if (cards.length) add('cards', 'all', today, `${cards.length} cards to revise`, 'Due by the revision gap', '/learn');
  for (const n of alive(book, 'note')) if (n.data.due && n.data.due <= today) add('note', n.id, n.data.due, n.data.title, 'You asked to see this note again', '/notes');
  for (const p of alive(book, 'project')) if (!p.data.done && p.data.due && gap(today, p.data.due) <= 3) add('work', p.id, p.data.due, p.data.name, `Work due ${when(p.data.due)}`, '/work', p.data.due <= today);
  for (const m of alive(book, 'memory')) if (m.data.until && m.data.until < today) add('memory', m.id, m.data.until, m.data.text, 'This remembered line has passed its date', '/settings');
  return out.sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.day.localeCompare(b.day));
}
/** Changes of period and of the slow planets in the next two weeks. The person can ask for fewer, like any other kind. */
export function skyNews(e: Engine, n: Natal, now: number, dayOf: (ms: number) => string): Item[] {
  const p = e.periodNow(n, now), soon = now + 14 * 864e5, out: Item[] = [], add = (id: string, ms: number, text: string, why: string) => out.push({ key: `period-${id}-${dayOf(ms)}`, cause: 'period', text, why, href: '/timing', day: dayOf(ms), urgent: false });
  if (n.asc === null) { /* Without a birth time these dates are too uncertain to announce. */ } else if (p.md.end < soon) add('main', p.md.end, 'Your main period changes', `The ${p.md.lord} period ends.`); else if (p.ad.end < soon) add('sub', p.ad.end, 'Your sub-period changes', `The ${p.ad.lord} sub-period ends.`);
  for (const x of e.ingresses(now, soon)) if (['Jupiter', 'Saturn', 'Rahu'].includes(x.id)) add(x.id, x.ms, `${x.id} enters ${SIGNS[x.to]}`, 'A slow planet changes sign.'); return out;
}
/** Leaves out what was marked seen, and kinds the person said they do not want. Payments and documents about to end are always shown. */
export function wanted(book: Book, items: Item[]) { const seen = new Set(alive(book, 'mail').filter((m) => m.data.read).map((m) => m.id)), off = new Set(alive(book, 'opinion').filter((o) => o.data.marks.includes('not relevant')).map((o) => o.data.about)); return items.filter((i) => !seen.has(`mail-${i.key}`) && (i.urgent || !off.has(`feed-${i.cause}`))); }

// ---------- looking back ----------
export interface Look { from: string; to: string; days: number; logged: number; tasksDone: number; putOff: number; habits: number; study: number; mood: number | null; sleep: number | null; goalsDone: string[]; goalsStuck: string[]; decisions: string[]; money: { money: string; left: number }[]; best: string[] }
/** Counts from records. A figure with nothing behind it is null, and the page says "not logged". */
export function look(book: Book, from: string, to: string): Look {
  const n = gap(from, to) + 1, days = Array.from({ length: n }, (_, i) => addDays(from, i)), s = days.map((d) => sumDay(book, d)), inside = (r: Rec) => !!r.day && r.day >= from && r.day <= to, avg = (x: (number | null)[]) => { const v = x.filter((y): y is number => y !== null); return v.length >= 3 ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; }, tasks = alive(book, 'task').filter(inside), marks = new Set(alive(book, 'mark').filter(inside).map((m) => m.data.goal)), goals = alive(book, 'goal'), tx = txns(book), months = [...new Set(days.map((d) => d.slice(0, 7)))], cur = [...new Set(tx.map((t) => t.money))];
  return { from, to, days: n, logged: s.filter((d) => [d.water, d.sleep, d.move, d.mood, d.rating, d.meals].some((v) => v !== null)).length, tasksDone: tasks.filter((t) => t.data.state === 'done').length, putOff: tasks.filter((t) => t.data.from.length > 0 && t.data.state === 'open').length, habits: s.reduce((a, d) => a + d.done.length, 0), study: alive(book, 'study').filter(inside).reduce((a, r) => a + r.data.minutes, 0), mood: avg(s.map((d) => d.mood)), sleep: avg(s.map((d) => d.sleep)),
    goalsDone: goals.filter((g) => g.data.done && g.updated >= Date.parse(from) && g.updated < Date.parse(to) + 864e5).map((g) => g.data.title), goalsStuck: goals.filter((g) => !g.data.done && g.at < Date.parse(from) && !marks.has(g.id) && !tasks.some((t) => t.data.goal === g.id && t.data.state === 'done')).map((g) => g.data.title), decisions: alive(book, 'decision').filter((d) => d.data.chosen && d.data.chosen >= from && d.data.chosen <= to).map((d) => d.data.title),
    money: cur.flatMap((c) => { const x = months.map((m) => month(tx.filter((t) => t.day >= from && t.day <= to), m, c)).filter((y) => y !== null); return x.length ? [{ money: c, left: x.reduce((a, y) => a + y.left, 0) }] : []; }), best: alive(book, 'review').filter(inside).map((r) => r.data.win || r.data.event).filter(Boolean).slice(-5) };
}
// ---------- forecasts ----------
/** Tallies by system. Unclear, irrelevant and skipped ones are counted apart, never as hits. */
export function score(book: Book) {
  const v = new Map(alive(book, 'verdict').map((x) => [x.data.forecast, x.data.answer])), out = new Map<string, Record<DataOf<'verdict'>['answer'] | 'open' | 'all', number>>();
  for (const f of alive(book, 'forecast')) { const k = f.data.system, r = out.get(k) ?? { happened: 0, partly: 0, no: 0, unclear: 0, irrelevant: 0, skip: 0, open: 0, all: 0 }; r[v.get(f.id) ?? 'open']++; r.all++; out.set(k, r); } return [...out];
}
// ---------- what the assistant may suggest doing ----------
export interface Move { kind: 'task' | 'goal' | 'note' | 'bill' | 'event' | 'memory'; data: Record<string, unknown>; day: string | null; say: string }
const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x)), isTime = (x: unknown): x is string => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x), str = (x: unknown, n: number) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n) : '');
/** Takes suggested actions out of an answer. Only six kinds of record exist here, each rebuilt field by field. Nothing is saved until the person presses the button. */
export function moves(answer: string, today: string): { text: string; moves: Move[] } {
  const out: Move[] = [], text = answer.replace(/^[ \t]*ACTION:?[ \t]*(\{.*\})[ \t]*$/gim, (_, j: string) => { let a: Record<string, unknown>; try { a = JSON.parse(j) as Record<string, unknown>; } catch { return ''; } const t = str(a.title ?? a.text, 140), d = isDay(a.day) ? a.day : null; if (!t || out.length >= 3) return '';
    if (a.do === 'task') out.push({ kind: 'task', day: d ?? today, say: t, data: { title: t, state: 'open', time: isTime(a.time) ? a.time : null, minutes: null, top: false, hard: false, due: null, project: null, goal: null, from: [] } }); else if (a.do === 'goal') out.push({ kind: 'goal', day: null, say: t, data: { title: t, area: 'Growth', due: d, done: false, share: false } });
    else if (a.do === 'note') out.push({ kind: 'note', day: today, say: t, data: { title: t, text: str(a.body, 4000), tags: [], url: '' } }); else if (a.do === 'memory') out.push({ kind: 'memory', day: null, say: t, data: { text: t, from: 'chat' } }); else if (a.do === 'bill' && d) out.push({ kind: 'bill', day: null, say: t, data: { name: t.slice(0, 100), amount: typeof a.amount === 'number' && a.amount >= 0 ? a.amount : null, due: d, every: 'once', kind: 'other' } }); else if (a.do === 'event' && d && isTime(a.start) && isTime(a.end) && a.start < a.end) out.push({ kind: 'event', day: d, say: t, data: { title: t.slice(0, 120), start: a.start, end: a.end } }); return ''; });
  return { text: text.replace(/\n{3,}/g, '\n\n').trim(), moves: out };
}
export type { Kind };
