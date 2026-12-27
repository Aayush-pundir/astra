'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Add, Entry, only, useAll, type Field } from '@/components/Keep';
import { Button, Plate, StateNote } from '@/components/ui';
import { addDays } from '@/engine/time';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { again, find, kindWord, links } from '@/lib/keep';
import { VOICE, ear } from '@/lib/lang';
import type { InputOf, Rec } from '@/lib/records';
const NOTE: Field[] = [{ key: 'title', label: 'Title', need: true }, { key: 'text', label: 'Note', type: 'long', max: 20000, hint: 'Write [[another title]] to link notes' }, { key: 'tags', label: 'Tags', type: 'tags', hint: 'Separate with commas' }, { key: 'url', label: 'Link', max: 500 }, { key: 'share', label: 'The assistant may use this note', type: 'check' }];
/** Microphone to text. The note under it says where the sound goes, before the first press. */
export function Speak({ onText }: { onText: (t: string) => void }) {
  const { prefs } = useApp(), [on, setOn] = useState(false), [err, setErr] = useState(''), [can, setCan] = useState(false), ref = useRef<ReturnType<typeof ear>>(null);
  useEffect(() => { const t = setTimeout(() => setCan(!!ear()), 0); return () => { clearTimeout(t); ref.current?.stop(); }; }, []); if (!can) return null;
  const go = () => { if (on) { ref.current?.stop(); return; } const e = ear(); if (!e) return; ref.current = e; e.lang = VOICE[prefs.chatLang === 'auto' ? prefs.lang : prefs.chatLang]; e.interimResults = false; e.onresult = (r) => onText(Array.from(r.results, (x) => x[0].transcript).join(' ')); e.onerror = (x) => setErr(x.error === 'not-allowed' ? 'The microphone is blocked for this page.' : 'Nothing was heard.'); e.onend = () => setOn(false); setErr(''); try { e.start(); setOn(true); } catch { setErr('The microphone could not start.'); } };
  return <span className="speak"><Button onClick={go} aria-pressed={on}>{on ? 'Stop listening' : 'Speak'}</Button>{err ? <small className="err" role="alert">{err}</small> : <small className="muted">Your browser turns speech into text, and may send the sound to its maker for that.</small>}</span>;
}
export function NotesPage() {
  const { put, today } = useApp(), all = useAll('note'), [q, setQ] = useState(''), { book, date } = useApp(), hits = q.trim().length > 1 ? find(book, q) : null, [quick, setQuick] = useState(''), tags = [...new Set(all.flatMap((n) => n.data.tags))].sort(), [tag, setTag] = useState(''), list = [...all].reverse().filter((n) => !tag || n.data.tags.includes(tag)), save = () => { const t = quick.trim(); if (!t) return; const first = t.split('\n')[0].slice(0, 160); put('note', { title: first, text: t.length > first.length ? t : '', tags: [], url: '' }, { day: today }); setQuick(''); };
  return <div className="page"><h1>Notes and search</h1>
    <Plate title="Find anything"><label className="field" htmlFor="find">Search notes, journal, tasks, people, documents and more<input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>{hits && (hits.length ? <ul className="entries" aria-label="Search results">{hits.map((h) => <li key={h.id}><span><Link href={h.href}>{own(h.title)}</Link><small>{kindWord(h.kind)}{h.day && `, ${date(h.day)}`}{h.bit !== h.title && <>. {own(h.bit)}</>}</small></span></li>)}</ul> : <p className="muted">Nothing matches all of those words.</p>)}<p className="muted small">The search runs on this device.</p></Plate>
    <Plate title="Quick note"><label className="sr" htmlFor="quick">Quick note</label><textarea id="quick" rows={3} maxLength={20000} value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="The first line becomes the title" /><div className="row"><Button look="solid" disabled={!quick.trim()} onClick={save}>Keep it</Button><Speak onText={(t) => setQuick((x) => `${x}${x && !x.endsWith(' ') ? ' ' : ''}${t}`)} /></div></Plate>
    <Plate title="Your notes" kind="record"><Add label="New note" fields={NOTE} onSave={(v) => put('note', v as InputOf<'note'>, { day: today })} />{tags.length > 0 && <div className="chips" role="group" aria-label="Tags">{tags.map((t) => <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? '' : t)}>{own(t)}</button>)}</div>}{list.length ? <ul className="cards">{list.map((n) => <Note key={n.id} n={n} />)}</ul> : <StateNote state="empty" title="No notes yet">Keep one idea above.</StateNote>}</Plate></div>;
}
function Note({ n }: { n: Rec<'note'> }) {
  const { put, book, today, date } = useApp(), x = n.data, { to, from } = links(book, n), url = only(x.url), set = (p: Partial<typeof x>) => put('note', { ...x, ...p }, { id: n.id, day: n.day });
  return <Entry r={n} fields={NOTE} name={x.title} sub={[n.day && date(n.day), x.tags.map(own).join(', '), x.share && 'the assistant may use it', x.due && `see again ${date(x.due)}`].filter(Boolean).join('. ')}>{x.text && <p className="pre">{own(x.text)}</p>}{url && <p><a href={url} target="_blank" rel="noopener noreferrer">{own(x.url)}</a></p>}
    {to.length > 0 && <p className="small">Links to {to.map((t, i) => <span key={t.id}>{i > 0 && ', '}<a href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ block: 'center' }); }}>{own(t.data.title)}</a></span>)}</p>}{from.length > 0 && <p className="small">Linked from {from.map((t, i) => <span key={t.id}>{i > 0 && ', '}{own(t.data.title)}</span>)}</p>}
    <div className="row">{x.due && x.due <= today ? <Button onClick={() => { const gap = again(x.gap, 'yes'); set({ gap, due: addDays(today, gap) }); }}>Seen, show later<span className="sr">, {own(x.title)}</span></Button> : !x.due ? <Button look="quiet" onClick={() => set({ gap: 3, due: addDays(today, 3) })}>Show me again in 3 days<span className="sr">, {own(x.title)}</span></Button> : <Button look="quiet" onClick={() => set({ gap: 0, due: null })}>Stop showing again<span className="sr">, {own(x.title)}</span></Button>}</div></Entry>;
}
