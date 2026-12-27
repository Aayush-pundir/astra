import { RULES } from './ai';
/** A question typed on another page, waiting for the chat page to open. */
export const waiting = { question: '' };
export interface Turn { role: 'user' | 'assistant'; content: string }
/** Where answers come from. `null` means chat is not available here, and the screen says why. */
export interface Asker { label: string; ask(turns: Turn[], data: string, onText: (t: string) => void, signal: AbortSignal): Promise<string> }
export class AskError extends Error { constructor(public code: 'permission' | 'busy' | 'failed' | 'login') { super({ permission: 'Chat needs your permission to use Claude. Reload the page to allow it.', login: 'Claude is not signed in on this Mac. Open Terminal, run “claude”, type /login, then ask again.', busy: 'Claude’s limit for now is reached. Try again later.', failed: 'That answer did not come through. Your question is still in the box.' }[code]); } }
type Sample = (input: Turn[], o: object) => Promise<{ text: string }>;
/** The question carries its own data. Earlier turns keep only their words. */
export const pack = (turns: Turn[], data: string): Turn[] => { const t = turns.slice(-9); while (t[0]?.role !== 'user') t.shift(); return t.map((x, i) => (i === t.length - 1 ? { ...x, content: `DATA: ${data}\n\nQUESTION: ${x.content}` } : x)); };

export const claudeAsker = (sample: Sample): Asker => ({
  label: 'Claude, on your subscription',
  async ask(turns, data, onText, signal) {
    const p = pack(turns, data); p[0] = { ...p[0], content: `${RULES}\n\n${p[0].content}` };
    try { return (await sample(p, { cache: false, signal, onText: ({ text }: { text: string }) => { if (text !== 'Thinking...') onText(text); } })).text; }
    catch (e) { const c = (e as { code?: string })?.code; throw new AskError(c === 'not_granted' ? 'permission' : c === 'rate_limited' ? 'busy' : 'failed'); }
  },
});
/** On this Mac only: a local route runs the Claude Code command with every tool switched off. */
export async function localAsker(): Promise<Asker | null> {
  try { const r = await fetch('/api/ask'); if (!r.ok || !((await r.json()) as { on: boolean }).on) return null; } catch { return null; }
  return { label: 'Claude, on your subscription, through this Mac', async ask(turns, data, onText, signal) {
    const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ turns: pack(turns, data) }), signal }); if (!r.ok || !r.body) throw new AskError(r.status === 429 ? 'busy' : 'failed');
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader(); let all = ''; for (;;) { const { done, value } = await reader.read(); if (done) break; all += value; if (!all.includes('\u0000')) onText(all); }
    const cut = all.indexOf('\u0000'); if (cut >= 0) { const why = all.slice(cut + 1); throw new AskError(why === 'login' || why === 'busy' ? why : 'failed'); } if (!all.trim()) throw new AskError('failed'); return all;
  } };
}
