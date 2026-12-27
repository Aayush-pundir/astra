import type { SupabaseClient } from '@supabase/supabase-js';
import type { Row, Wire } from './sync';
/** Only the public address and public key are used here. Row security in the database decides access. */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const hosted = Boolean(url && key);
let c: Promise<SupabaseClient> | null = null;
export const client = () => (c ??= import('@supabase/supabase-js').then((m) => m.createClient(url!, key!, { auth: { flowType: 'pkce' } })));
export function supabaseWire(s: SupabaseClient): Wire {
  const ok = <T,>(r: { data: T | null; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };
  return {
    pull: async (after) => (ok(await s.from('records').select('name,body,updated,seq').gt('seq', after).order('seq').limit(500)) ?? []) as Row[],
    push: async (rows) => { ok(await s.rpc('push_records', { rows })); }, wipe: async (row) => { ok(await s.rpc('wipe_records', { mark: row })); },
  };
}
