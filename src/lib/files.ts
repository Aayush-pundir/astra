/** The files themselves, kept only on this device and apart from the records. They are never synced and never sent to the assistant. */
const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('astra-files', 1); r.onupgradeneeded = () => { r.result.createObjectStore('files'); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); });
const run = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const db = await open(); try { return await new Promise<T>((ok, no) => { const t = db.transaction('files', mode), q = f(t.objectStore('files')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
export const putFile = (id: string, f: Blob) => run('readwrite', (s) => s.put(f, id));
export const getFile = (id: string) => run<Blob | undefined>('readonly', (s) => s.get(id));
export const dropFile = (id: string) => run('readwrite', (s) => s.delete(id));
export const clearFiles = () => run('readwrite', (s) => s.clear()).catch(() => undefined);
