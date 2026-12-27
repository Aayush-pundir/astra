import type { Vault } from './crypto';
import { LOCAL_ONLY, newer, parse, type Book, type Rec } from './records';

/** A place that keeps a copy for other devices. The device copy is always complete without it. */
export interface Remote { label: string; start(got: (recs: Rec[]) => void, state: (s: 'synced' | 'failed') => void): () => void; push(recs: Rec[], book: Book): Promise<void>; wipe(mark: Rec): Promise<void> }
const syncs = (r: Rec) => !LOCAL_ONLY.includes(r.kind);

// ---------- claude.ai private store ----------
interface Snap { id: string; exists?: boolean; data(): unknown }
export interface ClaudeCol { doc(id: string): { set(d: unknown): Promise<unknown>; delete(): Promise<unknown> }; get(): Promise<{ docs: Snap[] }>; onSnapshot(f: (s: { docs: Snap[]; metadata?: { fromCache?: boolean } }) => void, e: (x: unknown) => void): () => void }
export const bucket = (r: Rec) => (r.day ? `d-${r.day}` : 'base');
/** One document per day. A write is always the union of what the server had and what this device has, so two devices converge. */
export function claudeRemote(col: ClaudeCol): Remote {
  const seen = new Map<string, Map<string, Rec>>();
  const read = (docs: Snap[]) => docs.flatMap((d) => { const m = new Map<string, Rec>(); for (const x of Object.values(((d.data() as { r?: object }) ?? {}).r ?? {})) { const r = parse(JSON.parse(JSON.stringify(x))); if (r) m.set(r.id, r); } seen.set(d.id, m); return [...m.values()]; });
  return {
    label: 'your private Claude store',
    start: (got, state) => col.onSnapshot((s) => { const recs = read(s.docs); got(recs); if (!s.metadata?.fromCache) state('synced'); }, () => state('failed')),
    async push(recs, book) {
      for (const b of new Set(recs.filter(syncs).map(bucket))) {
        const m = new Map(seen.get(b)); for (const r of book.values()) if (syncs(r) && bucket(r) === b) m.set(r.id, m.has(r.id) ? newer(m.get(r.id)!, r) : r);
        for (const r of recs) if (bucket(r) === b && r.deleted) m.set(r.id, m.has(r.id) ? newer(m.get(r.id)!, r) : r);
        await col.doc(b).set({ r: JSON.parse(JSON.stringify(Object.fromEntries(m))) }); seen.set(b, m);
      }
    },
    async wipe(mark) { const all = await col.get(); await col.doc('base').set({ r: { [mark.id]: mark } }); for (const d of all.docs) if (d.id !== 'base') await col.doc(d.id).delete(); seen.clear(); },
  };
}

// ---------- Supabase, encrypted before upload ----------
export interface Row { name: string; body: string; updated: number; seq: number }
/** The four calls the hosted database offers. Supabase provides them; tests run them against real Postgres. */
export interface Wire { pull(after: number): Promise<Row[]>; push(rows: Omit<Row, 'seq'>[]): Promise<void>; wipe(row: Omit<Row, 'seq'>): Promise<void> }
export function sealedRemote(wire: Wire, v: Vault, every = 20000): Remote {
  let after = 0, stop = false; const row = async (r: Rec) => ({ name: await v.name(r.id), body: await v.seal(JSON.stringify(r)), updated: Math.round(r.updated) });
  return {
    label: 'your encrypted online copy',
    start(got, state) {
      let timer: ReturnType<typeof setTimeout>;
      const turn = async () => {
        try { for (;;) { const rows = await wire.pull(after), recs: Rec[] = []; for (const x of rows) { const r = parse(JSON.parse(await v.open(x.body))); if (r) recs.push(r); after = Math.max(after, x.seq); } if (recs.length) got(recs); if (rows.length < 500) break; } state('synced'); } catch { state('failed'); }
        if (!stop) timer = setTimeout(turn, every);
      };
      void turn(); return () => { stop = true; clearTimeout(timer); };
    },
    async push(recs) { const send = recs.filter(syncs); for (let i = 0; i < send.length; i += 200) await wire.push(await Promise.all(send.slice(i, i + 200).map(row))); },
    async wipe(mark) { await wire.wipe(await row(mark)); },
  };
}
