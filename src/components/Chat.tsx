'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button, StateNote } from '@/components/ui';
import { Speak } from '@/components/Notes';
import { own } from '@/i18n/core';
import { check, context, danger, speak, topics } from '@/lib/ai';
import { useApp } from '@/lib/app';
import { AskError, waiting } from '@/lib/ask';
import { reply, say } from '@/lib/lang';
import { moves, type Move } from '@/lib/life';
import { alive, type InputOf, type Kind } from '@/lib/records';

const TRY = ['How is today for work?', 'Aaj mujhe kis cheez par focus karna chahiye?', 'What does my current dasha mean?', 'मेरी नींद कैसी रही है?'];
const DOES: Record<Move['kind'], string> = { task: 'Add this task', goal: 'Add this goal', note: 'Keep this note', bill: 'Add this payment', event: 'Add this to the day', memory: 'Remember this' };
export function ChatPage() {
  const app = useApp(), { book, put, remove, asker, engine, natal, home, now, today, prefs, hidden } = app, log = alive(book, 'chat'), [q, setQ] = useState(waiting.question), [busy, setBusy] = useState<string | null>(null), [err, setErr] = useState(''), [help, setHelp] = useState(false), stop = useRef<AbortController | null>(null), end = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null), [clear, setClear] = useState(false), [can, setCan] = useState<Move[]>([]), [talking, setTalking] = useState('');
  useEffect(() => { waiting.question = ''; if (box.current?.value) box.current.focus(); return () => { stop.current?.abort(); if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }; }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [log.length, busy, help]);
  async function send(text: string) {
    text = text.trim(); if (!text || busy !== null) return; setErr('');
    if (danger(text)) { setHelp(true); return; } // stays on the device
    setHelp(false); setCan([]); if (!asker) return; const lang = reply(text, log.filter((r) => r.data.role === 'user').slice(-4).map((r) => r.data.text), prefs.chatLang, prefs.lang);
    const last = log.filter((r) => r.data.role === 'user').at(-1)?.data.text ?? '', about = topics(text).length ? text : `${last} ${text}`, c = context(about, engine, natal, book, home, now, today, prefs.shareLogs, hidden), turns = [...log.slice(-8).map((r) => ({ role: r.data.role, content: r.data.text })), { role: 'user' as const, content: text }];
    setQ(''); setBusy(''); const ac = (stop.current = new AbortController());
    try {
      const a = await asker.ask(turns, `${c.data}\n${speak(lang, prefs.terms)}`, (x) => setBusy(moves(x, today).text), ac.signal); if (ac.signal.aborted) return; const m = moves(a, today), r = check(m.text || 'Here is a step you could take.', c.ids), notes = [...r.cites.map((p, i) => `[${i + 1}] ${p.source}. ${p.tradition}.`), ...r.warnings];
      put('chat', { role: 'user', text }, { day: null, quiet: true }); put('chat', { role: 'assistant', text: notes.length ? `${r.text}\n\n${notes.join('\n')}` : r.text, sent: c.sent }, { day: null, quiet: true }); setCan(m.moves); if (prefs.voice) say(r.text, lang, prefs.speed);
    } catch (e) { setQ(text); if (!ac.signal.aborted) setErr(e instanceof AskError ? e.message : 'That answer did not come through. Your question is still in the box.'); } finally { setBusy(null); }
  }
  return (
    <div className="page ask"><h1>Ask</h1>
      {asker === null && <StateNote state="offline" title="Chat is not available here">It runs on your own Claude subscription, inside Claude or on your Mac with Astra started for it. No answer is made up in its place.</StateNote>}
      <div className="chat">
        {!log.length && busy === null && <div><p>Ask about your chart, a choice, a date or your own records, in English, Hindi or Hinglish.</p><div className="chips">{TRY.map((t) => <button key={t} type="button" onClick={() => { setQ(t); box.current?.focus(); }}>{t}</button>)}</div></div>}
        {log.map((r) => r.data.role === 'user' ? <div key={r.id} className="turn"><p className="you">{own(r.data.text)}</p>{r.data.text.length <= 300 && !alive(book, 'memory').some((m) => m.data.text === r.data.text) && <Button look="quiet" className="keep" onClick={() => put('memory', { text: r.data.text }, { day: null })}>Remember this<span className="sr">, {own(r.data.text.slice(0, 40))}</span></Button>}</div>
          : <article key={r.id} className="answer"><p className="said">{own(r.data.text)}</p><Heard id={r.id} text={r.data.text} on={talking === r.id} set={setTalking} />{r.data.sent && <details><summary>What was sent to Claude</summary><ul className="lines">{['Your question and the last few messages', ...r.data.sent].map((s) => <li key={s}>{s}</li>)}</ul><p className="muted small">Not sent: your name, birth date, birth time or birthplace.</p></details>}</article>)}
        {busy !== null && <article className="answer" aria-busy="true"><p className="said">{busy ? own(busy) : 'Reading your records and chart'}</p><Button look="quiet" onClick={() => stop.current?.abort()}>Stop</Button></article>}
        {can.length > 0 && <section className="hint" aria-label="Suggested steps"><p>Claude suggests this. Nothing is saved until you choose it.</p><ul className="entries">{can.map((m, i) => <li key={i}><span>{own(m.say)}{m.day && <small>{app.date(m.day)}</small>}</span><Button onClick={() => { try { put(m.kind as Kind, m.data as InputOf<Kind>, { day: m.day }); put('act', { what: `${DOES[m.kind]}: ${m.say}`.slice(0, 200), why: 'Suggested in chat, and you said yes', ok: true }, { day: today, quiet: true }); setCan(can.filter((x) => x !== m)); } catch { setErr('That could not be added.'); } }}>{DOES[m.kind]}<span className="sr">, {own(m.say)}</span></Button></li>)}</ul></section>}
        {help && <section className="state state-failed" role="alert"><div><b>Please talk to a person now.</b><p>This is not something a chart can answer, and you do not have to carry it alone. If you are in danger or have a medical emergency, call <a href="tel:112">112</a>. For support at any hour in India, call Tele-MANAS on <a href="tel:14416">14416</a>. Elsewhere, call your local emergency number.</p><p>Your message was not sent anywhere.</p></div></section>}
        {err && <StateNote state="failed" title={err} />}<div ref={end} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); void send(q); }}><label className="sr" htmlFor="q">Your question</label><textarea id="q" ref={box} rows={2} maxLength={1500} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(q); } }} placeholder="Ask about your chart, your day or your records" /><Button type="submit" look="solid" disabled={!q.trim() || busy !== null || (!asker && !danger(q))}>Ask</Button></form>
      <Speak onText={(t) => setQ((x) => `${x}${x ? ' ' : ''}${t}`)} />
      <p className="muted small">{asker ? `Answered by ${asker.label}. ` : asker === undefined ? 'Connecting to Claude. ' : ''}Tradition, not a forecast. Your logs are {prefs.shareLogs ? 'shared when a question needs them' : 'not shared'}: <Link href="/settings">change</Link>.{log.length > 0 && (clear ? <> Delete the whole conversation? <Button look="quiet" onClick={() => { remove(log.map((r) => r.id)); setClear(false); }}>Delete</Button><Button look="quiet" onClick={() => setClear(false)}>Keep</Button></> : <> <Button look="quiet" onClick={() => setClear(true)}>Delete conversation</Button></>)}</p>
    </div>);
}
/** Reads an answer aloud with the device's own voice, and rates it. Both stay on the device. */
function Heard({ id, text, on, set }: { id: string; text: string; on: boolean; set: (id: string) => void }) {
  const { prefs, put, book, remove } = useApp(), [open, setOpen] = useState(false), mine = alive(book, 'opinion').find((o) => o.data.about === id), can = typeof speechSynthesis !== 'undefined', MARKS = ['helpful', 'not helpful', 'incorrect', 'too generic', 'too long', 'missing context', 'wrong language', 'wrong calculation'] as const;
  return <div className="after">{can && <Button look="quiet" onClick={() => { if (on) { speechSynthesis.cancel(); set(''); } else { set(id); say(text, reply(text, [], 'auto', prefs.lang), prefs.speed, () => set('')); } }}>{on ? 'Stop reading' : 'Read aloud'}</Button>}{mine ? <span className="muted small">You said: {mine.data.marks.join(', ')}. <Button look="quiet" onClick={() => remove([mine.id])}>Take back</Button></span> : <Button look="quiet" aria-expanded={open} onClick={() => setOpen(!open)}>Was this useful?</Button>}{open && !mine && <div className="chips" role="group" aria-label="Your opinion">{MARKS.map((m) => <button key={m} type="button" onClick={() => { put('opinion', { about: id, marks: [m] }, { day: null, quiet: true }); setOpen(false); }}>{m[0].toUpperCase() + m.slice(1)}</button>)}</div>}</div>;
}
