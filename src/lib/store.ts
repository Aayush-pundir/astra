import { newer, parse, type Rec } from './records';

/** Records on this device. `dirty` marks what a server has not confirmed yet. */
export interface Store { kind: 'device' | 'memory'; all(): Promise<Rec[]>; put(rs: Rec[]): Promise<void>; dirty(): Promise<string[]>; clean(rs: Rec[]): Promise<void>; clear(): Promise<void> }
const done = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); });
const get = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

/** A tap must survive the page closing a moment later. The entry is noted at once in localStorage and removed when the database has it. */
const NOTE = 'astra-unsaved:';
const note = (rs: Rec[]): string => { const k = `${NOTE}${Date.now()}-${Math.random().toString(36).slice(2)}`; try { localStorage.setItem(k, JSON.stringify(rs)); } catch { /* the database write still follows */ } return k; };
const forget = (k: string) => { try { localStorage.removeItem(k); } catch { /* nothing was noted */ } };
const noted = (): [string, Rec[]][] => { try { return Object.keys(localStorage).filter((k) => k.startsWith(NOTE)).map((k) => { try { return [k, (JSON.parse(localStorage.getItem(k)!) as unknown[]).map(parse).filter((r): r is Rec => !!r)]; } catch { return [k, []]; } }); } catch { return []; } };

export async function openStore(name = 'astra'): Promise<Store> {
  try {
    const db = await new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => { r.result.createObjectStore('records', { keyPath: 'id' }); r.result.createObjectStore('dirty', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); });
    const write = async (rs: Rec[]) => { const t = db.transaction(['records', 'dirty'], 'readwrite', { durability: 'strict' }); for (const r of rs) { t.objectStore('records').put(r); t.objectStore('dirty').put({ id: r.id, updated: r.updated }); } await done(t); };
    const read = async () => (await get(db.transaction('records').objectStore('records').getAll())).map(parse).filter((r): r is Rec => !!r);
    for (const [k, rs] of noted()) { const have = new Map((await read()).map((r) => [r.id, r])), late = rs.filter((r) => !have.has(r.id) || newer(have.get(r.id)!, r) === r); if (late.length) await write(late); forget(k); }
    return {
      kind: 'device', all: read,
      async put(rs) { const k = note(rs); await write(rs); forget(k); },
      async dirty() { return (await get(db.transaction('dirty').objectStore('dirty').getAllKeys())) as string[]; },
      async clean(rs) { const t = db.transaction('dirty', 'readwrite'), s = t.objectStore('dirty'); for (const r of rs) { const q = s.get(r.id); q.onsuccess = () => { if (q.result && q.result.updated <= r.updated) s.delete(r.id); }; } await done(t); },
      async clear() { const t = db.transaction(['records', 'dirty'], 'readwrite'); t.objectStore('records').clear(); t.objectStore('dirty').clear(); await done(t); noted().forEach(([k]) => forget(k)); },
    };
  } catch { return memoryStore(); }
}
/** Private windows can refuse storage. The interface says when this is in use. */
export function memoryStore(): Store {
  const m = new Map<string, Rec>(), d = new Map<string, number>();
  return { kind: 'memory', all: async () => [...m.values()], put: async (rs) => { for (const r of rs) { m.set(r.id, r); d.set(r.id, r.updated); } }, dirty: async () => [...d.keys()], clean: async (rs) => { for (const r of rs) if ((d.get(r.id) ?? 0) <= r.updated) d.delete(r.id); }, clear: async () => { m.clear(); d.clear(); } };
}
