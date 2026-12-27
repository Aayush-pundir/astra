'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { addDays, at, localDay } from '@/engine/time';
import { DEFAULTS, createEngine, loadEphemeris, type Birth, type DayReading, type Engine, type Ephemeris, type Natal, type Place } from '@/engine';
import { localAsker, claudeAsker, type Asker } from './ask';
import { dayBells } from './day';
import { PREFS, alive, merge, parse, sumDay, type Book, type InputOf, type DaySum, type Kind, type Prefs, type Profile, type Rec } from './records';
import { openStore, type Store } from './store';
import { clearFiles } from './files';
import { setLanguage, tr } from '@/i18n/core';
import { flowBells } from './day';
import { claudeRemote, type ClaudeCol, type Remote } from './sync';

const JAIPUR: Place = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' };
/** Invented. Used only until the person adds their own details, and always labelled on screen. */
export const SAMPLE: Profile = { name: '', date: '1990-01-01', time: '10:00', certainty: 'exact', place: JAIPUR, home: JAIPUR, settings: DEFAULTS, agreed: '' };
export type SyncState = { state: 'off' | 'connecting' | 'synced' | 'waiting' | 'failed' | 'offline'; label: string };

interface App {
  engine: Engine; natal: Natal; profile: Profile; sample: boolean; home: Place; now: number; today: string; book: Book; prefs: Prefs; storage: Store['kind']; sync: SyncState; asker: Asker | null | undefined;
  put<K extends Kind>(kind: K, data: InputOf<K>, o?: { id?: string; day?: string | null; quiet?: boolean }): string;
  remove(ids: string[]): void; undo: { label: string; run(): void } | null; day(d: string): DaySum; reading(d: string): DayReading;
  /** True while a day's reading is kept from the person for the honest test. */
  hidden(d: string): boolean; bring(recs: Rec[]): void; wipe(): Promise<void>; attach(r: Remote | null): void;
  clock(ms: number): string; date(x: number | string, o?: Intl.DateTimeFormatOptions): string; dayStart(d: string): number;
}
type State = { at: 'loading' } | { at: 'failed'; why: string } | { at: 'ready'; app: App };
const Ctx = createContext<State>({ at: 'loading' });
export const useLoad = () => useContext(Ctx);
export function useApp(): App { const s = useContext(Ctx); if (s.at !== 'ready') throw new Error('useApp needs a ready app'); return s.app; }
const LOCALE = { en: 'en-IN', hi: 'hi-IN-u-nu-latn', hinglish: 'en-IN' };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
/** Same half of days hidden on every device: decided by the date and the person's own start, not by the score. */
export const drawn = (day: string, seed: string) => { let h = 2166136261; for (const c of seed + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) & 1) === 1; };
/** Names the birth details and settings a prediction was made from, without revealing them. */
const drawnMark = (key: string) => { const { date, time, place, fold, home, settings } = JSON.parse(key) as Profile, s = JSON.stringify([date, time, place, fold, home, settings]); let a = 5381, b = 52711; for (const c of s) { a = Math.imul(a, 33) ^ c.charCodeAt(0); b = Math.imul(b, 31) ^ c.charCodeAt(0); } return ((a >>> 0).toString(36) + (b >>> 0).toString(36)); };
type ClaudeGlobal = { use?(n: string): Promise<unknown> };

const within = (h: string, [a, b]: [string, string]) => (a <= b ? h >= a && h < b : h >= a || h < b);
export function AppProvider({ children }: { children: ReactNode }) {
  const [eph, setEph] = useState<Ephemeris | null>(null), [store, setStore] = useState<Store | null>(null), [book, setBook] = useState<Book>(new Map()), [now, setNow] = useState(0), [why, setWhy] = useState(''), [sync, setSync] = useState<SyncState>({ state: 'off', label: '' }), [asker, setAsker] = useState<Asker | null | undefined>(undefined), [undo, setUndo] = useState<App['undo']>(null), [remote, setRemote] = useState<Remote | null>(null);
  const live = useRef<Book>(new Map()), pushing = useRef(false), linked = useRef(false), tell = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    let on = true;
    (async () => { try { const [e, s] = await Promise.all([loadEphemeris(), openStore()]); if (!on) return; const { book: b } = merge(new Map(), await s.all()); live.current = b; setBook(b); setStore(s); setNow(Date.now()); setEph(e); void navigator.storage?.persist?.(); } catch (x) { if (on) setWhy(x instanceof Error ? x.message : 'Unknown problem'); } })();
    const t = setInterval(() => { if (!document.hidden) setNow(Date.now()); }, 30000), wake = () => { if (!document.hidden) setNow(Date.now()); }; document.addEventListener('visibilitychange', wake);
    return () => { on = false; clearInterval(t); document.removeEventListener('visibilitychange', wake); };
  }, []);

  /** Sends what the server has not confirmed. Safe to repeat: every record keeps its own id. */
  const flush = useCallback(async () => {
    if (!store || !remote || !linked.current || pushing.current) return; pushing.current = true;
    try { for (;;) { const ids = await store.dirty(), recs = ids.map((i) => live.current.get(i)).filter((r): r is Rec => !!r); if (!recs.length) break; await remote.push(recs, live.current); await store.clean(recs); } setSync({ state: 'synced', label: remote.label }); }
    catch { setSync({ state: navigator.onLine ? 'waiting' : 'offline', label: remote.label }); } finally { pushing.current = false; }
  }, [store, remote]);
  const take = useCallback((recs: Rec[], from: 'me' | 'server' | 'tab') => {
    const { book: b, changed } = merge(live.current, recs); if (!changed.length) return; live.current = b; setBook(b); if (from === 'tab' || !store) return;
    void store.put(changed).then(async () => { if (from === 'server') await store.clean(recs); tell.current?.postMessage(1); void flush(); }).catch(() => setWhy('This device could not save your entry. Check free space, then reload.'));
  }, [store, flush]);

  useEffect(() => { if (!store || typeof BroadcastChannel === 'undefined') return; const c = new BroadcastChannel('astra'); tell.current = c; c.onmessage = () => void store.all().then((r) => take(r, 'tab')); return () => c.close(); }, [store, take]);
  useEffect(() => {
    if (!store) return; let on = true; const c = (globalThis as { claude?: ClaudeGlobal }).claude;
    (async () => {
      if (!c?.use) { const a = await localAsker(); if (on) setAsker(a); return; }
      setSync({ state: 'connecting', label: 'your private Claude store' });
      const [s, db, user] = await Promise.all([c.use('sample'), c.use('db'), c.use('user')]) as [Parameters<typeof claudeAsker>[0] | null, { collection(p: string): ClaudeCol } | null, { id(): Promise<string | null> } | null];
      if (!on) return; setAsker(s ? claudeAsker(s) : null); const id = db && user && (await user.id()); if (!on) return; if (db && id) setRemote(claudeRemote(db.collection(`data/users/${id}`))); else setSync({ state: 'off', label: '' });
    })().catch(() => { if (on) { setAsker(null); setSync({ state: 'off', label: '' }); } });
    return () => { on = false; };
  }, [store]);
  useEffect(() => {
    if (!remote) return; linked.current = false;
    const stop = remote.start((r) => take(r, 'server'), (s) => { if (s === 'failed') return setSync({ state: navigator.onLine ? 'failed' : 'offline', label: remote.label }); linked.current = true; setSync({ state: 'synced', label: remote.label }); void flush(); }), again = () => void flush();
    addEventListener('online', again); return () => { stop(); linked.current = false; removeEventListener('online', again); };
  }, [remote, take, flush]);

  const mine = alive(book, 'profile')[0]?.data, profile = mine ?? SAMPLE, prefs = alive(book, 'prefs')[0]?.data ?? PREFS, key = JSON.stringify(profile);
  const core = useMemo(() => {
    if (!eph) return null; const p = JSON.parse(key) as Profile, engine = createEngine(eph, p.settings), cache = new Map<string, DayReading>();
    try { const natal = engine.natal(p as Birth); return { engine, natal, reading: (d: string) => { let r = cache.get(d); if (!r) cache.set(d, (r = engine.reading(natal, d, p.home))); return r; } }; } catch (x) { return { error: x instanceof Error ? x.message : 'Unknown problem' }; }
  }, [eph, key]);

  const today = now ? localDay(now, profile.home.zone) : '', seed = String(alive(book, 'profile')[0]?.id ?? '');
  /** Tomorrow and the next 13 days are locked now, before they begin. A locked prediction is never replaced. */
  useEffect(() => {
    if (!mine || !store || !today || !core || 'error' in core) return; const t = Date.now(), add: Rec[] = [], mark = drawnMark(key);
    for (let i = 1; i <= 14; i++) { const d = addDays(today, i), id = `pred-${d}-${mark}`; if (live.current.has(id)) continue; const r = core.reading(d), rec = parse({ id, kind: 'pred', day: d, at: t, updated: t, data: { score: r.score, areas: r.areas, formula: r.formula, engine: r.engine, lockedAt: t } }); if (rec) add.push(rec); }
    if (add.length) take(add, 'me');
  }, [mine, store, today, core, take, key]);
  const bells = today ? JSON.stringify([...prefs.remind.map((t) => [t, 'A moment to log your day.', `astra-${t}`]), ...(prefs.routine.ring ? dayBells(book, prefs.routine, today) : []), ...flowBells(book, prefs.routine, today)].filter(([h]) => !prefs.quiet || !within(h, prefs.quiet))) : '[]';
  useEffect(() => { // reminders ring only while Astra is open on this device
    const list = JSON.parse(bells) as [string, string, string][]; if (!list.length || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const ts = list.map(([h, body, tag]) => { const d = localDay(Date.now(), profile.home.zone); let t = at(d, h, profile.home.zone); if (t <= Date.now()) t = at(addDays(d, 1), h, profile.home.zone); return setTimeout(() => new Notification('Astra', { body: tr(body), tag }), t - Date.now()); }); return () => ts.forEach(clearTimeout);
  }, [bells, profile.home.zone, today]);

  const state = useMemo<State>(() => {
    if (why) return { at: 'failed', why }; if (!core || !store || !now) return { at: 'loading' }; if ('error' in core) return { at: 'failed', why: core.error! };
    const zone = profile.home.zone, fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE[prefs.lang], { ...o, timeZone: zone });
    const write = (recs: Rec[], label: string) => { const before = recs.map((r) => live.current.get(r.id)); take(recs, 'me'); if (label) setUndo({ label, run: () => { const t = Date.now(); take(recs.map((r, i) => (before[i] ? { ...before[i]!, updated: Math.max(t, r.updated + 1) } : ({ ...r, deleted: true, data: {}, updated: Math.max(t, r.updated + 1) } as Rec))), 'me'); setUndo(null); } }); };
    return { at: 'ready', app: {
      ...core, profile, sample: !mine, home: profile.home, now, today, book, prefs, storage: store.kind, sync, asker, undo,
      put(kind, data, o = {}) { const t = Date.now(), id = o.id ?? uid(), old = live.current.get(id), rec = parse({ id, kind, day: o.day === undefined ? today : o.day, at: old && !old.deleted ? old.at : t, updated: Math.max(t, (old?.updated ?? 0) + 1), data }); if (!rec) throw new Error(`Not a valid ${kind} entry.`); write([rec], o.quiet ? '' : 'Entry saved.'); return id; },
      remove(ids) { const t = Date.now(); write(ids.flatMap((id) => { const r = live.current.get(id); return r ? [{ ...r, deleted: true, data: {}, updated: Math.max(t, r.updated + 1) } as Rec] : []; }), 'Entry removed.'); },
      day: (d) => sumDay(book, d), hidden: (d) => prefs.hideDays && !!mine && d >= today && drawn(d, seed + profile.agreed) && sumDay(book, d).rating === null && !book.has(`seen-${d}`),
      bring: (r) => take(r, 'me'), attach: (r) => { setRemote(r); setSync(r ? { state: 'connecting', label: r.label } : { state: 'off', label: '' }); },
      async wipe() { const t = Date.now(), mark = parse({ id: 'wiped', kind: 'wiped', day: null, at: t, updated: t, data: {} })!; if (remote) await remote.wipe(mark); await store.clear(); await clearFiles(); live.current = new Map([[mark.id, mark]]); await store.put([mark]); if (remote) await store.clean([mark]); setBook(live.current); setUndo(null); tell.current?.postMessage(1); },
      clock: (ms) => fmt({ hour: 'numeric', minute: '2-digit' }).format(ms), date: (x, o = { day: 'numeric', month: 'short', year: 'numeric' }) => (typeof x === 'string' ? new Intl.DateTimeFormat(LOCALE[prefs.lang], { ...o, timeZone: 'UTC' }).format(new Date(x)) : fmt(o).format(x)), dayStart: (d) => at(d, '00:00', zone),
    } satisfies App };
  }, [why, core, store, now, profile, mine, seed, today, book, prefs, sync, asker, undo, remote, take]);
  // The language is set while rendering, before any child draws, and the key redraws every word when it changes.
  setLanguage(prefs.lang); useEffect(() => { document.documentElement.lang = prefs.lang === 'hi' ? 'hi' : prefs.lang === 'hinglish' ? 'hi-Latn' : 'en'; }, [prefs.lang]);
  return <Ctx.Provider value={state}><div key={prefs.lang} className="app" data-calm={prefs.calm || undefined} data-contrast={prefs.contrast || undefined} data-detail={prefs.detail}>{children}</div></Ctx.Provider>;
}
