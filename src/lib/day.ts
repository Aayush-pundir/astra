import { alive, sumDay, type Book, type DataOf, type Rec, type Routine } from './records';

/** The day companion's rules. Everything here uses only what the person wrote. Nothing astrological enters this file. */
export type Part = 'morning' | 'work' | 'midday' | 'evening' | 'night';
export const PARTS: [Part, string][] = [['morning', 'Morning'], ['work', 'Work'], ['midday', 'Midday'], ['evening', 'Evening'], ['night', 'Night']];
export const DAY_TYPES = { work: 'Work day', learning: 'Learning day', personal: 'Personal day', recovery: 'Recovery day' } as const;
export type DayType = keyof typeof DAY_TYPES;
export const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const hm = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
export const SMALL_HOURS = 240;
/** Which part of the day it is, from the person's own times. Before 4 am still belongs to the night before. */
export function partAt(min: number, r: Routine): Part {
  const bed = mins(r.bed) < SMALL_HOURS ? mins(r.bed) + 1440 : mins(r.bed), now = min < SMALL_HOURS ? min + 1440 : min;
  if (now >= bed - 75) return 'night'; if (now >= mins(r.evening)) return 'evening';
  if (now >= mins(r.midday) - 30 && now < mins(r.midday) + 90) return 'midday';
  return now < mins(r.wake) + 120 ? 'morning' : 'work';
}
/** The four times must follow each other, or the parts of the day would overlap. */
export function routineProblem(r: Routine): string | null {
  const bed = mins(r.bed) < SMALL_HOURS ? mins(r.bed) + 1440 : mins(r.bed);
  if (!(mins(r.wake) >= SMALL_HOURS && mins(r.wake) + 60 <= mins(r.midday) && mins(r.midday) + 60 <= mins(r.evening) && mins(r.evening) + 90 <= bed)) return 'The times must run in order: wake after 4 am, then midday, evening, bed.';
  if (r.from && r.to && mins(r.to) <= mins(r.from)) return 'Planning hours must end after they start.';
  return null;
}

export type Task = Rec<'task'>;
export const tasksOn = (book: Book, d: string) => alive(book, 'task').filter((t) => t.day === d).sort((a, b) => rank(b) - rank(a) || a.at - b.at);
const rank = (t: Task) => (t.data.state === 'open' ? 8 : 0) + (t.data.top ? 4 : 0) + (t.data.hard ? 2 : 0);
/** Open tasks left on earlier days. They are shown, never moved without the person. */
export const leftOver = (book: Book, d: string) => alive(book, 'task').filter((t) => t.day !== null && t.day < d && t.data.state === 'open');
const gone = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Suggested priorities, each with the reason shown to the person. A fixed order: must not slip, due soon, put off before, tied to a goal. */
export function suggest(list: Task[], d: string): { task: Task; why: string }[] {
  return list.filter((t) => t.data.state === 'open' && !t.data.top).map((task) => {
    const { hard, due, from, goal, project } = task.data, left = due ? gone(d, due) : null;
    const w: [number, string][] = [];
    if (hard) w.push([50, 'You marked it as not to be put off']);
    if (left !== null && left <= 3) w.push([left < 0 ? 45 : 40 - 5 * left, left < 0 ? 'Its date has passed' : left === 0 ? 'Due today' : left === 1 ? 'Due tomorrow' : `Due in ${left} days`]);
    if (from.length) w.push([Math.min(24, 8 * from.length), `Put off ${from.length} ${from.length === 1 ? 'time' : 'times'} already`]);
    if (goal || project) w.push([6, goal ? 'Moves one of your goals' : 'Part of a work item']);
    return { task, n: w.reduce((a, x) => a + x[0], 0), why: w.sort((a, b) => b[0] - a[0])[0]?.[1] ?? 'Next on your list' };
  }).sort((a, b) => b.n - a.n || a.task.at - b.task.at).map(({ task, why }) => ({ task, why }));
}
/** The one task that should not slip, or nothing when the list gives no reason to pick one. */
export const mustDo = (list: Task[], d: string) => { const open = list.filter((t) => t.data.state === 'open'), s = suggest(open.map((t) => ({ ...t, data: { ...t.data, top: false } })), d)[0]; return s && !['Next on your list', 'Moves one of your goals', 'Part of a work item'].includes(s.why) ? s : null; };

export interface Block { start: number; end: number; title: string; kind: 'event' | 'task'; id: string }
export interface Plan { blocks: Block[]; left: Task[]; unsized: Task[]; clash: boolean }
/** Puts sized tasks into the free time the person allowed. It never invents an event, a length or free hours. */
export function schedule(o: { from: number; to: number; now: number; events: Rec<'event'>[]; tasks: Task[]; gentle: boolean }): Plan {
  const gap = o.gentle ? 20 : 10, open = o.tasks.filter((t) => t.data.state === 'open'), blocks: Block[] = o.events.map((e) => ({ start: mins(e.data.start), end: mins(e.data.end), title: e.data.title, kind: 'event', id: e.id }));
  for (const t of open) if (t.data.time) blocks.push({ start: mins(t.data.time), end: Math.min(1440, mins(t.data.time) + (t.data.minutes ?? 0)), title: t.data.title, kind: 'task', id: t.id });
  const left: Task[] = [], unsized = open.filter((t) => !t.data.time && !t.data.minutes), order = open.filter((t) => !t.data.time && t.data.minutes);
  for (const t of order) {
    const need = t.data.minutes!; let at = Math.ceil(Math.max(o.from, o.now) / 5) * 5, done = false;
    for (const b of [...blocks].sort((a, c) => a.start - c.start)) { if (b.end + gap <= at) continue; if (at + need + gap <= b.start) break; at = Math.max(at, b.end + gap); }
    if (at + need <= o.to) { blocks.push({ start: at, end: at + need, title: t.data.title, kind: 'task', id: t.id }); done = true; }
    if (!done) left.push(t);
  }
  blocks.sort((a, b) => a.start - b.start || a.end - b.end);
  return { blocks, left, unsized, clash: blocks.some((b, i) => i > 0 && b.start < blocks[i - 1].end) };
}
/** How many tasks the person usually finishes: the middle value over days that had tasks. Silent until there are five such days. */
export function usual(book: Book, d: string): number | null {
  const by = new Map<string, number>(); for (const t of alive(book, 'task')) if (t.day && t.day < d && gone(t.day, d) <= 28) by.set(t.day, (by.get(t.day) ?? 0) + (t.data.state === 'done' ? 1 : 0));
  const xs = [...by.values()].sort((a, b) => a - b), m = xs.length >> 1; return xs.length < 5 ? null : xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2;
}
/** The goal that needs a look: closest date first, among goals with no open or finished task in the last 7 days. */
export function quietGoal(book: Book, d: string): Rec<'goal'> | null {
  const busy = new Set(alive(book, 'task').filter((t) => t.day && Math.abs(gone(t.day, d)) <= 7 && t.data.state !== 'dropped').map((t) => t.data.goal));
  return alive(book, 'goal').filter((g) => !g.data.done && !busy.has(g.id)).sort((a, b) => (a.data.due ?? '9').localeCompare(b.data.due ?? '9'))[0] ?? null;
}
/** The habit done on the fewest of the last 7 days, not yet done today. */
export function quietHabit(book: Book, d: string): { habit: Rec<'habit'>; days: number } | null {
  const done = alive(book, 'done'), today = new Set(done.filter((r) => r.day === d).map((r) => r.data.habit));
  return alive(book, 'habit').filter((h) => !h.data.archived && !today.has(h.id)).map((habit) => ({ habit, days: new Set(done.filter((r) => r.data.habit === habit.id && r.day && r.day < d && gone(r.day, d) <= 7).map((r) => r.day)).size })).sort((a, b) => a.days - b.days || a.habit.at - b.habit.at)[0] ?? null;
}
export const running = (book: Book, now: number) => alive(book, 'focus').filter((f) => f.data.minutes === null && now - f.at < 6 * 36e5).at(-1) ?? null;

export interface DayStory { done: Task[]; open: Task[]; moved: Task[]; dropped: Task[]; focus: number | null; events: Rec<'event'>[]; plan: DataOf<'plan'> | null; review: DataOf<'review'> | null; intent: string | null; habits: { done: number; all: number }; checks: Rec<'check'>[]; sum: ReturnType<typeof sumDay> }
/** A day as it was recorded. A task put off from this day is counted here even after it moved on. */
export function story(book: Book, d: string): DayStory {
  const all = alive(book, 'task'), on = all.filter((t) => t.day === d), of = <K extends 'plan' | 'review' | 'intent'>(k: K) => alive(book, k).filter((r) => r.day === d).at(-1)?.data ?? null, sum = sumDay(book, d), f = alive(book, 'focus').filter((r) => r.day === d && r.data.minutes !== null), habits = alive(book, 'habit').filter((h) => !h.data.archived);
  return { done: on.filter((t) => t.data.state === 'done'), open: on.filter((t) => t.data.state === 'open'), dropped: on.filter((t) => t.data.state === 'dropped'), moved: all.filter((t) => t.day !== d && t.data.from.includes(d)), focus: f.length ? f.reduce((a, r) => a + r.data.minutes!, 0) : null, events: eventsOn(book, d), plan: of('plan') as DataOf<'plan'> | null, review: of('review') as DataOf<'review'> | null, intent: (of('intent') as DataOf<'intent'> | null)?.text ?? null, habits: { done: habits.filter((h) => sum.done.includes(h.id)).length, all: habits.length }, checks: alive(book, 'check').filter((r) => r.day === d), sum };
}
export const eventsOn = (book: Book, d: string) => alive(book, 'event').filter((e) => e.day === d).sort((a, b) => a.data.start.localeCompare(b.data.start));
/** A short line to hold on to. Built from the person's own first task, so it is never a stock quotation. */
export function intention(type: DayType | null, first: string | null, avoid: string | null): string | null {
  if (type === 'recovery') return first ? `Rest first. Only “${first}” has to happen.` : 'Rest first. Nothing else has to happen.';
  return first ? `“${first}” first${avoid ? `, ${avoid} later` : ''}.` : null;
}
/** Plain preparation lists, written for Astra from common practice. They are starting points, not a standard or legal advice. */
export const WORK_KINDS = {
  deliverable: ['Deliverable', ['Write down what “finished” means', 'Make the first full draft', 'Check numbers against the source', 'Send for review']],
  reporting: ['Financial report', ['Confirm the cut-off date', 'Agree balances to the ledger', 'Explain the large changes from last period', 'Get the report reviewed']],
  audit: ['Audit', ['List open points from last time', 'Collect supporting documents', 'Reconcile the key balances', 'Name one person for each open query']],
  tax: ['Accounting or tax question', ['Write the exact question', 'Find the current rule on the official site', 'Note the rule, its date and where it applies', 'Confirm with a qualified adviser']],
  meeting: ['Meeting', ['Write the outcome you want', 'List your three main questions', 'Read the last notes', 'Send decisions and owners after it']],
  other: ['Other work', []],
} as const satisfies Record<string, readonly [string, readonly string[]]>;
/** What may ring today: check-ins not yet answered, fixed items ten minutes ahead, timed tasks. The words never repeat what was written. */
export function dayBells(book: Book, r: Routine, d: string): [string, string, string][] {
  const asked = new Set(alive(book, 'check').filter((c) => c.day === d).map((c) => c.data.part)), out: [string, string, string][] = [], bed = (mins(r.bed) + 1440 - 45) % 1440;
  for (const [part, t, words] of [['morning', r.wake, 'Good morning. Your day is ready to plan.'], ['midday', r.midday, 'Midday check-in.'], ['evening', r.evening, 'Time to close the day.']] as const) if (!asked.has(part)) out.push([t, words, `astra-${part}`]);
  out.push([hm(bed), 'Time to wind down.', 'astra-night']);
  for (const e of eventsOn(book, d)) out.push([hm(Math.max(0, mins(e.data.start) - 10)), 'Something fixed starts in 10 minutes.', `astra-${e.id}`]);
  for (const t of tasksOn(book, d)) if (t.data.time && t.data.state === 'open') out.push([t.data.time, 'A task is planned for now.', `astra-${t.id}`]);
  return out;
}

/** The small routines the person switched on. Reminders only. Nothing is changed or sent. */
export function flowBells(book: Book, r: Routine, d: string): [string, string, string][] {
  const on = new Set(alive(book, 'flow').filter((f) => f.data.on).map((f) => f.data.when)), t = new Date(d), out: [string, string, string][] = [], add = (at: string, text: string, tag: string) => out.push([at, text, `flow-${tag}`]);
  if (on.has('morning')) add(r.wake, 'See what needs a look today.', 'morning'); if (on.has('evening')) add(r.evening, 'Close the day and pick up what is left.', 'evening');
  if (on.has('week') && t.getUTCDay() === 0) add(r.evening, 'Plan the week. See your goals.', 'week'); if (on.has('month') && new Date(+t + 864e5).getUTCMonth() !== t.getUTCMonth()) add(r.evening, 'Month end. Look at money and goals.', 'month');
  if (on.has('meeting')) for (const e of eventsOn(book, d)) { const m = mins(e.data.start) - 15; if (m > 0) add(hm(m), 'Something fixed starts in 15 minutes.', `meeting-${e.id}`); }
  if (on.has('deadline') && alive(book, 'project').some((p) => !p.data.done && p.data.due && Date.parse(p.data.due) - +t <= 3 * 864e5 && p.data.due >= d)) add(r.wake, 'A work date is close.', 'deadline');
  return out;
}
