import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { vault } from '@/lib/crypto';
import { parse, type Rec } from '@/lib/records';
import { sealedRemote, type Row, type Wire } from '@/lib/sync';

// Real Postgres in this process, with the parts of Supabase that the migration relies on.
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', C = '00000000-0000-4000-8000-00000000000c'; let db: PGlite;
const as = async <T,>(who: string | null, f: () => Promise<T>) => { await db.exec(`set role ${who ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub', '${who ?? ''}', false)`); try { return await f(); } finally { await db.exec('reset role'); } };
const name = (n: number) => n.toString(16).padStart(40, '0'), push = (rows: unknown) => db.query('select public.push_records($1::jsonb)', [JSON.stringify(rows)]);
const wire = (who: string): Wire => ({ pull: (after) => as(who, async () => (await db.query<Row>('select name, body, updated::float8 as updated, seq::float8 as seq from public.records where seq > $1 order by seq limit 500', [after])).rows), push: (r) => as(who, async () => { await push(r); }), wipe: (r) => as(who, async () => { await db.query('select public.wipe_records($1::jsonb)', [JSON.stringify(r)]); }) });
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key); insert into auth.users values ('${A}'), ('${B}'), ('${C}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$; grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  await db.exec(readFileSync('database/migrations/0001_records.sql', 'utf8'));
}, 30000);

it('two accounts cannot see, change or delete each other’s rows', async () => {
  await as(A, () => push([{ name: name(1), body: 'v1.a', updated: 5 }])); await as(B, () => push([{ name: name(1), body: 'v1.b', updated: 9 }]));
  expect((await as(A, () => db.query('select body from public.records'))).rows).toEqual([{ body: 'v1.a' }]);
  expect((await as(B, () => db.query(`delete from public.records where user_id = '${A}' returning name`))).rows).toEqual([]);
  await expect(as(B, () => db.query(`update public.records set body = 'v1.x'`))).rejects.toThrow(/permission denied/);
  await expect(as(B, () => db.query(`insert into public.records (user_id, name, body, updated) values ('${A}', '${name(2)}', 'v1.x', 1)`))).rejects.toThrow(/permission denied/);
  await expect(as(B, () => db.query(`insert into public.audit_events (user_id, action) values ('${A}', 'wipe')`))).rejects.toThrow(/permission denied/);
  await expect(as(A, () => db.query('delete from public.audit_events'))).rejects.toThrow(/permission denied/);
});
it('signed-out visitors can do nothing', async () => { for (const q of ['select * from public.records', 'select * from public.audit_events', "select public.push_records('[]')", 'select public.delete_account()']) await expect(as(null, () => db.query(q))).rejects.toThrow(/permission denied/); });
it('refuses readable or malformed bodies and oversized batches', async () => { for (const bad of [[{ name: name(3), body: 'plain text', updated: 1 }], [{ name: 'water-2026', body: 'v1.a', updated: 1 }], [{ name: name(3), body: 'v1.a', updated: 0 }], Array.from({ length: 201 }, (_, i) => ({ name: name(i), body: 'v1.a', updated: 1 }))]) await expect(as(A, () => push(bad))).rejects.toThrow(); });
it('keeps the newest, and a change is pulled again', async () => {
  const read = async () => (await as(A, () => db.query<{ body: string; seq: number }>(`select body, seq::int from public.records where name = '${name(1)}'`))).rows[0], one = await read();
  await as(A, () => push([{ name: name(1), body: 'v1.old', updated: 4 }])); expect(await read()).toEqual(one); await as(A, () => push([{ name: name(1), body: 'v1.new', updated: 6 }])); const two = await read(); expect(two.body).toBe('v1.new'); expect(two.seq).toBeGreaterThan(one.seq);
});
it('two devices share encrypted records through the real database, then a wipe clears it', async () => {
  const v = await vault('a long test passphrase', C, 1000), rec = parse({ id: 'journal-2026-12-27', kind: 'journal', day: '2026-12-27', at: 1, updated: 2, data: { text: 'गुप्त note', share: false } })!, chat = parse({ id: 'c1', kind: 'chat', day: null, at: 1, updated: 2, data: { role: 'user', text: 'stays here' } })!;
  await sealedRemote(wire(C), v).push([rec, chat], new Map()); const raw = JSON.stringify((await db.query(`select name, body from public.records where user_id = '${C}'`)).rows); expect(raw).not.toMatch(/journal|2026|note|stays/);
  const read = (pass: string) => new Promise<Rec[] | 'failed'>((ok) => { void vault(pass, C, 1000).then((w) => { let got: Rec[] = []; const end = sealedRemote(wire(C), w).start((r) => { got = r; }, (s) => { end0(); ok(s === 'failed' ? 'failed' : got); }); const end0 = () => setTimeout(() => end()); }); });
  expect(await read('a long test passphrase')).toEqual([rec]); expect(await read('a wrong test passphrase')).toBe('failed');
  await sealedRemote(wire(C), v).wipe(parse({ id: 'wiped', kind: 'wiped', day: null, at: 3, updated: 3, data: {} })!); expect(((await read('a long test passphrase')) as Rec[]).map((r) => r.id)).toEqual(['wiped']); expect((await as(C, () => db.query('select action from public.audit_events'))).rows).toEqual([{ action: 'wipe' }]);
});
it('deleting the account removes everything, for that account only', async () => { await as(A, () => db.query('select public.delete_account()')); expect((await db.query(`select 1 from public.records where user_id = '${A}'`)).rows).toEqual([]); expect((await db.query(`select 1 from public.records where user_id = '${B}'`)).rows).toHaveLength(1); expect((await db.query('select 1 from auth.users')).rows).toHaveLength(2); });
it('every table with personal data has forced row security', async () => { expect((await db.query(`select relname from pg_class c join pg_namespace n on n.oid = relnamespace where nspname = 'public' and relkind = 'r' and not (relrowsecurity and relforcerowsecurity)`)).rows).toEqual([]); });
