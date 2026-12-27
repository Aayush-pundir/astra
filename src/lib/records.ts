import { z } from 'zod';

/** Every record the person makes. Nothing astrological is ever written into these except `pred`, which is locked. */
const five = z.number().int().min(1).max(5), day = z.string().regex(/^\d{4}-\d\d-\d\d$/), time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), ref = z.string().max(80).nullable(), words = (n: number) => z.string().max(n).default(''), cash = z.number().finite().min(-1e13).max(1e13), money = z.string().regex(/^[A-Z]{3}$/).default('INR');
const routine = z.object({ wake: time, midday: time, evening: time, bed: time, from: time.nullable(), to: time.nullable(), ring: z.boolean(), wind: z.array(z.string().min(1).max(80)).max(8) });
export type Routine = z.infer<typeof routine>;
export const ROUTINE: Routine = { wake: '07:00', midday: '13:00', evening: '19:00', bed: '23:00', from: null, to: null, ring: false, wind: [] };
const place = z.object({ name: z.string().min(1).max(120), lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180), zone: z.string().min(1).max(60) });
export const AREAS = ['Career', 'Money', 'Relationships', 'Health', 'Learning', 'Home', 'Family', 'Growth', 'Spirituality', 'Travel', 'Lifestyle'] as const;
export const DATA = {
  profile: z.object({ name: z.string().max(80), date: day, time: z.string().regex(/^\d\d:\d\d$/).nullable(), certainty: z.enum(['exact', 'about', 'unknown']), place, fold: z.union([z.literal(0), z.literal(1)]).optional(), home: place, settings: z.object({ ayanamsa: z.enum(['lahiri', 'raman', 'krishnamurti']), node: z.enum(['mean', 'true']), dashaYear: z.union([z.literal(365.25), z.literal(365.2422), z.literal(360)]) }), agreed: z.string() }),
  prefs: z.object({ style: z.enum(['north', 'south', 'round']), calm: z.boolean(), shareLogs: z.boolean(), hideDays: z.boolean(), remind: z.array(z.string().regex(/^\d\d:\d\d$/)).max(6), routine: routine.default(ROUTINE), sky: z.boolean().default(true), sharePlan: z.boolean().default(false), lang: z.enum(['en', 'hi', 'hinglish']).default('en'), chatLang: z.enum(['auto', 'en', 'hi', 'hinglish']).default('auto'), terms: z.enum(['simple', 'traditional']).default('simple'), voice: z.boolean().default(false), speed: z.number().min(0.5).max(2).default(1), hide: z.array(z.string().max(20)).max(20).default([]), detail: z.enum(['simple', 'standard', 'full']).default('standard'), contrast: z.boolean().default(false), quiet: z.tuple([time, time]).nullable().default(null), allow: z.array(z.enum(['money', 'goals', 'learning', 'forecasts'])).max(8).default([]), money: money }),
  water: z.object({ ml: z.number().int().min(0).max(3000) }),
  meal: z.object({ tags: z.array(z.string().max(40)).max(12), note: z.string().max(300).optional() }),
  sleep: z.object({ minutes: z.number().int().min(0).max(1200), quality: five.nullable() }),
  move: z.object({ minutes: z.number().int().min(0).max(900), what: z.string().max(60).optional() }),
  feel: z.object({ key: z.enum(['mood', 'energy', 'stress', 'focus']), value: five }),
  habit: z.object({ name: z.string().min(1).max(60), archived: z.boolean() }),
  done: z.object({ habit: z.string() }),
  target: z.object({ what: z.literal('water'), amount: z.number().int().min(250).max(8000) }),
  journal: z.object({ text: z.string().max(8000), share: z.boolean() }),
  intent: z.object({ text: z.string().min(1).max(120) }),
  goal: z.object({ title: z.string().min(1).max(140), area: z.enum(AREAS), due: day.nullable(), done: z.boolean(), share: z.boolean(), now: words(300), want: words(300), why: words(300), weight: five.nullable().default(null), unit: words(20), start: z.number().finite().nullable().default(null), target: z.number().finite().nullable().default(null) }),
  mark: z.object({ goal: z.string().max(80), value: z.number().finite(), note: words(200) }),
  task: z.object({ title: z.string().min(1).max(140), state: z.enum(['open', 'done', 'dropped']), top: z.boolean(), hard: z.boolean(), minutes: z.number().int().min(5).max(480).nullable(), time: time.nullable(), due: day.nullable(), goal: ref, project: ref, from: z.array(day).max(60), note: z.string().max(300).optional(), person: ref.optional() }),
  event: z.object({ title: z.string().min(1).max(140), start: time, end: time }).refine((e) => e.end > e.start),
  plan: z.object({ type: z.enum(['work', 'learning', 'personal', 'recovery']).nullable(), learn: z.string().max(140), avoid: z.string().max(80), block: z.string().max(300) }),
  focus: z.object({ task: ref, planned: z.number().int().min(5).max(120), minutes: z.number().int().min(0).max(120).nullable() }),
  check: z.object({ part: z.enum(['morning', 'midday', 'evening', 'night']), skipped: z.boolean() }),
  review: z.object({ event: z.string().max(500), lesson: z.string().max(500), win: z.string().max(500), hard: z.string().max(500) }),
  project: z.object({ name: z.string().min(1).max(120), kind: z.enum(['deliverable', 'reporting', 'audit', 'tax', 'meeting', 'other']), due: day.nullable(), note: z.string().max(1000), done: z.boolean() }),
  rating: z.object({ value: five, hidden: z.boolean(), seen: z.boolean() }),
  pred: z.object({ score: z.number(), areas: z.record(z.string(), z.number()), formula: z.string(), engine: z.string(), lockedAt: z.number() }),
  memory: z.object({ text: z.string().min(1).max(300), topic: z.enum(['about me', 'work', 'money', 'people', 'health', 'plans', 'other']).default('other'), until: day.nullable().default(null), from: z.enum(['typed', 'chat']).default('typed'), paused: z.boolean().default(false) }),
  chat: z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(20000), sent: z.array(z.string()).optional(), thread: z.string().max(80).optional(), about: z.array(z.string()).optional() }),
  decision: z.object({ title: z.string().min(1).max(160), options: words(1500), goal: ref.default(null), expect: words(800), reasons: words(1500), missing: words(800), risks: words(800), sky: words(500), check: day.nullable().default(null), choice: words(500), chosen: day.nullable().default(null), outcome: words(1000), lesson: words(800) }),
  scenario: z.object({ name: z.string().min(1).max(100), saved: cash, income: cash, spend: cash, raise: z.number().min(-50).max(100), rise: z.number().min(-20).max(100), growth: z.number().min(-50).max(50), cost: cash, month: z.number().int().min(0).max(120), gap: z.number().int().min(0).max(60), after: cash.nullable(), money, skills: words(500), risks: words(800), needs: words(500), next: words(300) }),
  learn: z.object({ title: z.string().min(1).max(160), kind: z.enum(['topic', 'book', 'article', 'course', 'standard']), area: z.enum(AREAS), minutes: z.number().int().min(5).max(600).nullable(), url: words(500), state: z.enum(['next', 'now', 'done']), use: words(500) }),
  study: z.object({ item: ref, minutes: z.number().int().min(1).max(600) }),
  card: z.object({ front: z.string().min(1).max(300), back: z.string().min(1).max(1000), item: ref.default(null), due: day, gap: z.number().int().min(0).max(3650), seen: z.number().int().min(0), missed: z.number().int().min(0) }),
  career: z.object({ role: words(120), industry: words(120), since: words(60), target: words(200), skills: words(1000), grow: words(1000), duties: words(1000), wins: words(2000) }),
  txn: z.object({ out: z.boolean(), amount: cash.min(0), money, cat: z.string().min(1).max(40), note: words(200), account: ref.default(null), fixed: z.boolean().default(false) }),
  account: z.object({ name: z.string().min(1).max(80), kind: z.enum(['bank', 'cash', 'investment', 'insurance', 'card', 'loan']), balance: cash, money, limit: cash.nullable().default(null), rate: z.number().min(0).max(100).nullable().default(null), emi: cash.nullable().default(null), asOf: day }),
  budget: z.object({ cat: z.string().min(1).max(40), limit: cash.min(0), money }),
  bill: z.object({ name: z.string().min(1).max(100), amount: cash.min(0).nullable(), money, due: day, every: z.enum(['once', 'month', 'quarter', 'year']), kind: z.enum(['bill', 'tax', 'insurance', 'loan', 'card', 'other']), source: words(300) }),
  note: z.object({ title: z.string().min(1).max(160), text: words(20000), tags: z.array(z.string().max(30)).max(12), url: words(500), share: z.boolean().default(false), links: z.array(z.string().max(80)).max(40).default([]), due: day.nullable().default(null), gap: z.number().int().min(0).max(3650).default(0) }),
  person: z.object({ name: z.string().min(1).max(80), who: z.enum(['family', 'friend', 'mentor', 'colleague', 'professional', 'other']), birthday: words(5), dates: words(300), note: words(1500), every: z.number().int().min(1).max(365).nullable().default(null) }),
  touch: z.object({ person: z.string().max(80), what: words(500) }),
  doc: z.object({ name: z.string().min(1).max(200), kind: z.enum(['certificate', 'qualification', 'employment', 'financial', 'insurance', 'tax', 'identity', 'agreement', 'letter', 'health', 'other']), file: words(200), mime: words(100), size: z.number().int().min(0).default(0), date: day.nullable().default(null), expiry: day.nullable().default(null), issuer: words(160), amount: words(100), tags: z.array(z.string().max(30)).max(12).default([]), text: words(400000), note: words(1000) }),
  trip: z.object({ name: z.string().min(1).max(120), place: words(120), start: day.nullable(), end: day.nullable(), kind: z.enum(['day', 'weekend', 'holiday', 'business', 'pilgrimage', 'abroad']), budget: cash.nullable(), money, plan: words(4000), done: z.boolean() }),
  spent: z.object({ trip: z.string().max(80), what: words(100), amount: cash.min(0) }),
  forecast: z.object({ question: z.string().min(1).max(300), text: z.string().min(1).max(1000), start: day, end: day, system: z.string().max(80), sources: words(500), sign: z.string().min(1).max(300), certainty: z.enum(['low', 'medium', 'high']), engine: z.string().max(200), lockedAt: z.number() }),
  verdict: z.object({ forecast: z.string().max(80), answer: z.enum(['happened', 'partly', 'no', 'unclear', 'irrelevant', 'skip']), note: words(500) }),
  life: z.object({ title: z.string().min(1).max(160), area: z.enum(AREAS), felt: five.nullable(), note: words(1000), until: day.nullable().default(null), /** A checkable kind of event, from EVENTS in engine/predict/core. Empty when not chosen. */ event: words(30) }),
  claim: z.object({ topic: z.string().max(20), event: z.string().max(30), start: day, end: day, share: z.number().min(0).max(1), need: z.number().int().min(0).max(20), speaking: z.number().int().min(0).max(20), methods: z.array(z.string().max(20)).max(20), silent: z.array(z.string().max(20)).max(20), tone: z.number().int().min(-1).max(1), guess: z.number().min(0).max(1).nullable(), time: z.string().max(5).nullable(), rules: z.string().max(40), engine: z.string().max(200), batch: z.string().max(80), lockedAt: z.number() }),
  horary: z.object({ question: z.string().min(1).max(300), topic: z.string().max(20), asked: z.number(), place, number: z.number().int().min(1).max(249).nullable(), answers: z.array(z.object({ system: z.string().max(40), lean: z.enum(['yes', 'no', 'unclear']) })).max(6), rules: z.string().max(40), engine: z.string().max(200), lockedAt: z.number() }),
  model: z.object({ off: z.array(z.string().max(20)).max(20), why: words(400), events: z.number().int().min(0), rules: z.string().max(40), test: z.string().max(40) }),
  lesson: z.object({ lesson: z.string().max(40), right: z.number().int().min(0), of: z.number().int().min(0) }),
  flow: z.object({ name: z.string().min(1).max(80), when: z.enum(['morning', 'evening', 'week', 'month', 'meeting', 'deadline']), on: z.boolean() }),
  act: z.object({ what: z.string().max(200), why: words(200), used: words(300), ok: z.boolean(), left: words(300) }),
  mail: z.object({ text: z.string().min(1).max(200), href: words(100), kind: words(30), read: z.boolean() }),
  opinion: z.object({ about: z.string().max(80), marks: z.array(z.enum(['helpful', 'not helpful', 'incorrect', 'too generic', 'too long', 'missing context', 'wrong language', 'wrong calculation', 'not relevant'])).max(9), note: words(500) }),
  draft: z.object({ title: z.string().min(1).max(160), kind: z.enum(['email', 'message', 'agenda', 'minutes', 'report', 'talk']), tone: words(30), facts: words(4000), text: words(12000) }),
  measure: z.object({ what: z.enum(['steps', 'walk', 'run', 'heart', 'resting', 'burned', 'exercise', 'weight']), value: z.number().finite(), unit: words(20), source: z.string().max(80) }),
  seen: z.object({}),
  wiped: z.object({}),
} as const;
export type Kind = keyof typeof DATA;
export type DataOf<K extends Kind> = z.infer<(typeof DATA)[K]>;
/** What may be written: fields with a default can be left out. */
export type InputOf<K extends Kind> = z.input<(typeof DATA)[K]>;
export interface Rec<K extends Kind = Kind> { id: string; kind: K; day: string | null; at: number; updated: number; deleted?: boolean; data: DataOf<K> }
export type Profile = DataOf<'profile'>; export type Prefs = DataOf<'prefs'>;
export const PREFS: Prefs = DATA.prefs.parse({ style: 'north', calm: false, shareLogs: false, hideDays: false, remind: [] });

/** Conversations and documents stay on the device: they never sync. */
export const LOCAL_ONLY: Kind[] = ['chat', 'doc', 'mail'];
const shape = z.object({ id: z.string().min(1).max(80), kind: z.enum(Object.keys(DATA) as [Kind, ...Kind[]]), day: day.nullable(), at: z.number().finite(), updated: z.number().finite(), deleted: z.boolean().optional(), data: z.unknown() });
/** Anything from outside (file, another device, server) passes here. Returns null when it is not valid. */
export function parse(x: unknown): Rec | null {
  const r = shape.safeParse(x); if (!r.success) return null;
  if (r.data.deleted) return { ...r.data, data: {} } as unknown as Rec;
  const d = DATA[r.data.kind].safeParse(r.data.data); return d.success ? ({ ...r.data, data: d.data } as Rec) : null;
}
/** Newest change wins, except a locked prediction, where the first one written stands. */
export function newer(a: Rec, b: Rec): Rec {
  if ((a.kind === 'pred' || a.kind === 'forecast' || a.kind === 'claim' || a.kind === 'horary') && b.kind === a.kind && !a.deleted && !b.deleted) return (a.data as DataOf<'pred'>).lockedAt <= (b.data as DataOf<'pred'>).lockedAt ? a : b;
  if (a.updated !== b.updated) return a.updated > b.updated ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b; // same answer on every device
}
export type Book = Map<string, Rec>;
export function merge(book: Book, incoming: Rec[]): { book: Book; changed: Rec[] } {
  const out = new Map(book), changed: Rec[] = [];
  const put = (r: Rec) => { const old = out.get(r.id), win = old ? newer(old, r) : r; if (win !== old) { out.set(r.id, win); changed.push(win); } };
  incoming.forEach(put);
  const wipe = out.get('wiped'); // a full deletion on one device removes older copies everywhere
  if (wipe) for (const [id, r] of out) if (id !== 'wiped' && r.updated <= wipe.updated) { out.delete(id); changed.push({ ...r, deleted: true, data: {} } as Rec); }
  return { book: out, changed };
}

// ---------- reading a day ----------
export const alive = <K extends Kind>(book: Book, kind: K) => [...book.values()].filter((r) => r.kind === kind && !r.deleted).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)) as Rec<K>[];
export interface DaySum { water: number | null; meals: string[] | null; sleep: number | null; quality: number | null; move: number | null; mood: number | null; energy: number | null; stress: number | null; focus: number | null; done: string[]; rating: number | null }
/** null means not logged. Zero is something the person recorded. The two are never swapped. */
export function sumDay(book: Book, d: string): DaySum {
  const of = <K extends Kind>(k: K) => alive(book, k).filter((r) => r.day === d), add = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) : null), last = <T,>(xs: T[]) => xs[xs.length - 1];
  const feel = (k: string) => last(of('feel').filter((r) => r.data.key === k))?.data.value ?? null, meals = of('meal'), sleep = last(of('sleep'));
  return { water: add(of('water').map((r) => r.data.ml)), meals: meals.length ? meals.flatMap((r) => r.data.tags) : null, sleep: sleep?.data.minutes ?? null, quality: sleep?.data.quality ?? null, move: add(of('move').map((r) => r.data.minutes)), mood: feel('mood'), energy: feel('energy'), stress: feel('stress'), focus: feel('focus'), done: of('done').map((r) => r.data.habit), rating: last(of('rating'))?.data.value ?? null };
}

// ---------- export and import ----------
export const toJson = (book: Book) => JSON.stringify({ app: 'astra', format: 1, exported: new Date().toISOString(), records: [...book.values()].filter((r) => !r.deleted) }, null, 1);
export function toCsv(book: Book): string {
  // A leading = + - @ can run as a formula in a spreadsheet, so it is made plain text.
  const cell = (v: unknown) => { let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`; return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
  const rows = [...book.values()].filter((r) => !r.deleted && !['prefs', 'wiped'].includes(r.kind)).sort((a, b) => a.at - b.at);
  return ['day,recorded_at,kind,field,value', ...rows.flatMap((r) => Object.entries(r.data).map(([k, v]) => [r.day, new Date(r.at).toISOString(), r.kind, k, v].map(cell).join(',')))].join('\r\n');
}
export function fromJson(text: string): { good: Rec[]; bad: number } {
  const x = JSON.parse(text) as { app?: string; records?: unknown[] };
  if (x?.app !== 'astra' || !Array.isArray(x.records)) throw new Error('This is not an Astra export file.');
  const all = x.records.map(parse); return { good: all.filter((r): r is Rec => !!r), bad: all.filter((r) => !r).length };
}
