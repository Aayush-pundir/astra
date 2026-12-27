import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { z } from 'zod';
import { RULES } from '@/lib/ai';

export const runtime = 'nodejs', dynamic = 'force-dynamic';
const Body = z.object({ turns: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(60000) })).min(1).max(10) });
let busy = 0;
/** Off unless this machine's owner turns it on, and then only for pages opened on this machine. Never for a public host. */
function allowed(req: Request): boolean {
  if (process.env.ASTRA_LOCAL_AI !== '1' || process.env.VERCEL) return false;
  const host = req.headers.get('host') ?? '', origin = req.headers.get('origin'), site = req.headers.get('sec-fetch-site');
  return /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host) && (!origin || origin === `http://${host}`) && (!site || site === 'same-origin' || site === 'none');
}
export const GET = (req: Request) => Response.json({ on: allowed(req) }, { headers: { 'cache-control': 'no-store' } });
export async function POST(req: Request) {
  if (!allowed(req) || !req.headers.get('origin')) return new Response('Not available here.', { status: 403 });
  if (!req.headers.get('content-type')?.startsWith('application/json')) return new Response('Send JSON.', { status: 415 });
  const raw = await req.text(); if (raw.length > 200_000) return new Response('Too long.', { status: 413 });
  let body; try { body = Body.safeParse(JSON.parse(raw)); } catch { return new Response('Not valid JSON.', { status: 400 }); }
  if (!body.success) return new Response('Not a valid question.', { status: 400 });
  if (busy >= 2) return new Response('Busy.', { status: 429 });
  busy++;
  const prompt = body.data.turns.map((t) => `${t.role === 'user' ? 'PERSON' : 'ASTRA'}: ${t.content}`).join('\n\n');
  // Fixed arguments and no shell. The person's words go in through stdin only. No tools, servers, settings or saved session.
  const child = spawn('claude', ['-p', '--model', 'sonnet', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', RULES, '--output-format', 'stream-json', '--include-partial-messages', '--verbose'], { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'ignore'] });
  let over = false; const end = () => { if (!over) { over = true; busy--; clearTimeout(timer); } }, timer = setTimeout(() => child.kill(), 120_000);
  child.stdin.on('error', () => {}); child.stdin.end(prompt); req.signal.addEventListener('abort', () => child.kill());
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      const enc = new TextEncoder(); let buf = '', open = true; const close = (failed: boolean, why = '') => { end(); if (open) { open = false; if (failed) c.enqueue(enc.encode(`\u0000${why}`)); c.close(); } };
      child.stdout.setEncoding('utf8').on('data', (s: string) => { buf += s; const lines = buf.split('\n'); buf = lines.pop()!; for (const l of lines) { try { const m = JSON.parse(l); if (m.type === 'stream_event' && m.event?.delta?.type === 'text_delta' && open) c.enqueue(enc.encode(m.event.delta.text)); if (m.type === 'result' && m.is_error) close(true, /not logged in|\/login/i.test(String(m.result)) ? 'login' : /limit/i.test(String(m.result)) ? 'busy' : ''); } catch { /* a line that is not JSON carries no answer */ } } });
      child.on('error', () => close(true)); child.on('close', (code) => close(code !== 0));
    },
    cancel() { child.kill(); },
  });
  return new Response(stream, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
}
