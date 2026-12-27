'use client';
import { Scene } from '@/components/Scene';
import { useState } from 'react';
import { Button, Choice, Plate, StateNote, Switch } from '@/components/ui';
import { useApp } from '@/lib/app';
import { hours, tone } from '@/lib/astro';
import { AREAS, alive, type DataOf } from '@/lib/records';
import { own } from '@/i18n/core';
export function JournalPage() {
  const { book, today, date, day, put, remove, sample } = useApp(), entry = alive(book, 'journal').find((r) => r.day === today)?.data, [draft, setDraft] = useState<string | null>(null), text = draft ?? entry?.text ?? '', saved = text === (entry?.text ?? '');
  const old = alive(book, 'journal').filter((r) => r.day && r.day < today).reverse();
  return (
    <div className="page"><h1>Journal and goals</h1><Scene name="journal" />
      <Plate title="Rate the day" kind="record">
        <RateDay d={today} />
      </Plate>
      <Plate title="Today’s entry" kind="record">
        <label className="sr" htmlFor="entry">Your entry</label><textarea id="entry" rows={7} value={text} maxLength={8000} onChange={(e) => setDraft(e.target.value)} placeholder="What happened? What did you decide, and why?" />
        <div className="row"><Button look="solid" disabled={saved} onClick={() => { if (text.trim()) put('journal', { text, share: entry?.share ?? false }, { id: `journal-${today}` }); else remove([`journal-${today}`]); setDraft(null); }}>Save entry</Button><span className="muted" role="status">{!text && saved ? 'Nothing written yet' : saved ? 'Saved' : 'Not saved yet'}</span></div>
        {entry && <Switch label="Let the assistant read this entry" note="Off unless you turn it on" checked={entry.share} onChange={(share) => put('journal', { ...entry, share }, { id: `journal-${today}`, quiet: true })} />}
      </Plate>
      <Goals />
      <Plate title="Earlier days">{old.length ? <ol className="past">{old.slice(0, 60).map((r) => { const s = day(r.day!); return <li key={r.id}><h3>{date(r.day!, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</h3><p>{own(r.data.text)}</p><p className="muted small">{[s.rating !== null && `Day ${s.rating} of 5`, s.mood !== null && `mood ${s.mood}`, s.sleep !== null && `slept ${hours(s.sleep)}`, s.water !== null && `${s.water} ml water`].filter(Boolean).join(', ') || 'Nothing else logged'}</p><div className="row"><Switch label="Let the assistant read this" checked={r.data.share} onChange={(share) => put('journal', { ...r.data, share }, { id: r.id, day: r.day, quiet: true })} /><Button look="quiet" aria-label={`Delete the entry of ${date(r.day!)}`} onClick={() => remove([r.id])}>Delete</Button></div></li>; })}</ol> : <StateNote state="empty" title="No earlier entries">Past days will appear here, newest first, with your records beside them.</StateNote>}</Plate>
      {sample && <p className="muted small">You are on the sample chart. What you write is still saved on this device.</p>}
    </div>);
}
function Goals() {
  const { book, put, remove, date, today } = useApp(), goals = alive(book, 'goal').sort((a, b) => Number(a.data.done) - Number(b.data.done)), [title, setTitle] = useState(''), [area, setArea] = useState<DataOf<'goal'>['area']>('Career'), [due, setDue] = useState('');
  return <Plate title="Goals" kind="record">
    {goals.length ? <ul className="habits goals">{goals.map((g) => { const save = (p: Partial<DataOf<'goal'>>) => put('goal', { ...g.data, ...p }, { id: g.id, day: null }); return <li key={g.id}><button type="button" role="checkbox" aria-checked={g.data.done} onClick={() => save({ done: !g.data.done })}><i aria-hidden="true" /><span>{own(g.data.title)}<small>{g.data.area}{g.data.due ? `, by ${date(g.data.due)}${!g.data.done && g.data.due < today ? ', date passed' : ''}` : ''}</small></span></button><Button look="quiet" aria-pressed={g.data.share} aria-label={`${g.data.share ? 'Stop sharing' : 'Share'} “${own(g.data.title)}” with the assistant`} onClick={() => save({ share: !g.data.share })}>{g.data.share ? 'Shared' : 'Share'}</Button><Button look="quiet" aria-label={`Delete “${own(g.data.title)}”`} onClick={() => remove([g.id])}>Delete</Button></li>; })}</ul> : <p>No goals yet. One clear goal is enough to start.</p>}
    <form className="goal-form" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { put('goal', { title: title.trim(), area, due: due || null, done: false, share: false }, { day: null }); setTitle(''); setDue(''); } }}><label className="field">New goal<input value={title} maxLength={140} onChange={(e) => setTitle(e.target.value)} placeholder="Apply to three jobs" /></label><label className="field">Area<select value={area} onChange={(e) => setArea(e.target.value as typeof area)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label><label className="field">By (optional)<input type="date" min={today} value={due} onChange={(e) => setDue(e.target.value)} /></label><Button type="submit" disabled={!title.trim()}>Add goal</Button></form>
  </Plate>;
}
/** Rating a day. The order matters for the honest test, so the comparison stays closed until the rating exists. */
export function RateDay({ d }: { d: string }) {
  const { book, put, reading, hidden } = useApp(), [shown, setShown] = useState(false), rating = alive(book, 'rating').find((r) => r.day === d)?.data;
  const rate = (value: number) => put('rating', { value, hidden: rating?.hidden ?? hidden(d), seen: rating ? rating.seen || rating.value !== value : book.has(`seen-${d}`) }, { id: `rating-${d}`, day: d });
  return <>
        <Choice hideLabel label="How was today, 1 to 5" value={rating?.value ?? null} onChange={rate} options={[{ value: 1, text: '1', hint: 'hard' }, { value: 2, text: '2' }, { value: 3, text: '3' }, { value: 4, text: '4' }, { value: 5, text: '5', hint: 'very good' }]} />
        <div className="reveal">{!rating ? <p className="muted">1 is hard, 5 is very good. Rate it near the end of the day, before you compare it with the reading. Changing it later takes the day out of the honest test.</p> : shown ? <p>You rated it <b>{rating.value} of 5</b>. Tradition read it as <b>{tone(reading(d).score).toLowerCase()}</b>. One day proves nothing either way.</p> : <Button onClick={() => setShown(true)}>Compare with the reading</Button>}</div>
  </>;
}
