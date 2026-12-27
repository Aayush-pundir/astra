import { expect, it } from 'vitest';
import { alive, fromJson, merge, parse, sumDay, toCsv, toJson, type Book, type Rec } from '@/lib/records';
import { claudeRemote, type ClaudeCol } from '@/lib/sync';
const D = '2026-12-27', rec = (id: string, kind: string, data: object, updated = 1, day: string | null = D) => { const r = parse({ id, kind, day, at: updated, updated, data }); if (!r) throw new Error(`bad ${id}`); return r; }, book = (...r: Rec[]): Book => new Map(r.map((x) => [x.id, x]));

it('not logged is never zero, and zero is never missing', () => { expect(sumDay(book(), D)).toMatchObject({ water: null, meals: null, sleep: null, move: null, mood: null, rating: null }); expect(sumDay(book(rec('w', 'water', { ml: 0 })), D).water).toBe(0); expect(sumDay(book(rec('w', 'water', { ml: 250 }), rec('x', 'water', { ml: 500 }), rec('y', 'water', { ml: 100 }, 1, '2026-12-26')), D).water).toBe(750); });
it('the same entry arriving twice counts once', () => { const w = rec('w', 'water', { ml: 250 }); const { book: b } = merge(book(w), [w, { ...w }]); expect(sumDay(b, D).water).toBe(250); expect(merge(b, [w]).changed).toEqual([]); });
it('merging gives the same result in any order', () => { const a = rec('m', 'feel', { key: 'mood', value: 2 }, 5), b = rec('m', 'feel', { key: 'mood', value: 4 }, 5), c = { ...rec('m', 'feel', { key: 'mood', value: 1 }, 4), deleted: true } as Rec, r = [[a, b, c], [c, b, a], [b, a, c]].map((o) => JSON.stringify([...merge(new Map(), o).book])); expect(new Set(r).size).toBe(1); });
it('a locked prediction cannot be replaced', () => { const p = (score: number, lockedAt: number, updated: number) => rec('pred-1', 'pred', { score, areas: {}, formula: 'score 1', engine: 'x', lockedAt }, updated); expect((merge(book(p(60, 10, 10)), [p(99, 20, 999)]).book.get('pred-1')!.data as { score: number }).score).toBe(60); });
it('a wipe removes older records and keeps later ones', () => { const { book: b } = merge(book(rec('a', 'water', { ml: 1 }, 5), rec('b', 'water', { ml: 2 }, 50)), [rec('wiped', 'wiped', {}, 20, null)]); expect(alive(b, 'water').map((r) => r.id)).toEqual(['b']); });
it('refuses bad data from files and servers', () => { for (const [kind, data] of [['water', { ml: -1 }], ['water', { ml: 1e9 }], ['feel', { key: 'mood', value: 9 }], ['nope', {}], ['journal', { text: 5, share: false }]]) expect(parse({ id: 'x', kind, day: D, at: 1, updated: 1, data })).toBeNull(); expect(() => fromJson('{"a":1}')).toThrow(); expect(fromJson(JSON.stringify({ app: 'astra', records: [{ id: 1 }] }))).toEqual({ good: [], bad: 1 }); });
it('export and import give back the same records', () => { const b = book(rec('j', 'journal', { text: 'He said "हाँ", then\nleft', share: false }), rec('w', 'water', { ml: 0 })); expect(fromJson(toJson(b)).good).toEqual([...b.values()]); expect(toCsv(b)).toContain('"He said ""हाँ"", then\nleft"'); });
it('spreadsheet formulas in text are made harmless', () => expect(toCsv(book(rec('j', 'journal', { text: '=HYPERLINK("http://x")', share: false })))).toContain(`"'=HYPERLINK(""http://x"")"`));
it('two devices on the Claude store converge, even after writing at the same time', async () => {
  const docs = new Map<string, unknown>(), subs: (() => void)[] = [], snap = () => ({ docs: [...docs].map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false } });
  const col = (): ClaudeCol => ({ doc: (id) => ({ set: async (d) => { docs.set(id, d); }, delete: async () => { docs.delete(id); } }), get: async () => snap(), onSnapshot: (f) => { subs.push(() => f(snap())); f(snap()); return () => {}; } });
  const device = () => { const d = { b: new Map() as Book, r: claudeRemote(col()), extra: [] as Rec[] }; d.r.start((recs) => { d.extra = [...d.b.values()].filter((x) => !recs.some((y) => y.id === x.id)); d.b = merge(d.b, recs).book; }, () => {}); return d; }, x = device(), y = device();
  const w1 = rec('w1', 'water', { ml: 250 }), w2 = rec('w2', 'water', { ml: 500 }), secret = rec('c', 'chat', { role: 'user', text: 'private' }); x.b.set('w1', w1); x.b.set('c', secret); y.b.set('w2', w2);
  await Promise.all([x.r.push([w1, secret], x.b), y.r.push([w2], y.b)]);
  for (let i = 0; i < 3; i++) { subs.forEach((f) => f()); for (const d of [x, y]) if (d.extra.length) await d.r.push(d.extra, d.b); }
  expect([sumDay(x.b, D).water, sumDay(y.b, D).water]).toEqual([750, 750]); expect(JSON.stringify([...docs])).not.toContain('private');
  await x.r.wipe(rec('wiped', 'wiped', {}, 99, null)); expect([...docs.keys()]).toEqual(['base']);
});
