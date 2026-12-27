'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Button, Plate } from '@/components/ui';
import { addDays, at } from '@/engine/time';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { SIGNS } from '@/lib/astro';
import { tasksOn } from '@/lib/day';
import { alive, type Book } from '@/lib/records';
interface Mark { text: string; kind: string; href: string }
/** Everything the person dated, by day. Birthdays come round each year. */
export function dated(book: Book, days: Set<string>): Map<string, Mark[]> {
  const out = new Map<string, Mark[]>(), add = (d: string | null | undefined, text: string, kind: string, href: string) => { if (d && days.has(d)) out.set(d, [...(out.get(d) ?? []), { text, kind, href }]); };
  for (const e of alive(book, 'event')) add(e.day, e.data.title, 'Fixed', '/'); for (const g of alive(book, 'goal')) if (!g.data.done) add(g.data.due, g.data.title, 'Goal', '/direction'); for (const p of alive(book, 'project')) if (!p.data.done) add(p.data.due, p.data.name, 'Work', '/work');
  for (const b of alive(book, 'bill')) add(b.data.due, b.data.name, 'Payment', '/money'); for (const d of alive(book, 'doc')) add(d.data.expiry, d.data.name, 'Document ends', '/vault'); for (const t of alive(book, 'trip')) if (!t.data.done) { add(t.data.start, t.data.name, 'Trip starts', '/trips'); if (t.data.end !== t.data.start) add(t.data.end, t.data.name, 'Trip ends', '/trips'); }
  for (const p of alive(book, 'person')) if (p.data.birthday) for (const d of days) if (d.slice(5) === p.data.birthday) add(d, p.data.name, 'Birthday', '/people'); return out;
}
export function CalendarPage() {
  const { book, today, engine, home, date, clock } = useApp(), [month, setMonth] = useState(today.slice(0, 7)), [pick, setPick] = useState(today);
  const first = `${month}-01`, lead = (new Date(first).getUTCDay() + 6) % 7, size = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate(), days = Array.from({ length: size }, (_, i) => addDays(first, i)), marks = dated(book, new Set(days)), start = at(first, '00:00', home.zone), moves = engine.ingresses(start, start + size * 864e5), go = (n: number) => { const d = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - 1 + n, 1)).toISOString().slice(0, 10); setMonth(d.slice(0, 7)); setPick(d.slice(0, 7) === today.slice(0, 7) ? today : d); };
  const list = marks.get(pick) ?? [], tasks = tasksOn(book, pick), noon = at(pick, '12:00', home.zone), p = engine.panchang(noon, home, false), sky = moves.filter((m) => m.ms >= at(pick, '00:00', home.zone) && m.ms < at(addDays(pick, 1), '00:00', home.zone)), fixed = alive(book, 'event').filter((e) => e.day === pick);
  return <div className="page"><h1>Calendar</h1><p className="lead">Your own dates first. The sky is shown apart, and no day is called lucky or unlucky.</p>
    <Plate title={date(first, { month: 'long', year: 'numeric' })} action={<span className="row"><Button look="quiet" onClick={() => go(-1)}>Month before</Button><Button look="quiet" onClick={() => go(1)}>Month after</Button></span>}><div className="month" role="group" aria-label="Days">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((_, i) => <small key={i} aria-hidden="true">{date(addDays('2026-01-05', i), { weekday: 'narrow' })}</small>)}{days.map((d, i) => { const n = (marks.get(d)?.length ?? 0) + tasksOn(book, d).length; return <button key={d} type="button" style={i ? undefined : { gridColumnStart: lead + 1 }} aria-pressed={d === pick} aria-current={d === today ? 'date' : undefined} onClick={() => setPick(d)}><span aria-hidden="true">{i + 1}</span><span className="sr">{date(d)}{n ? `, ${n} noted` : ''}</span>{n > 0 && <i aria-hidden="true" />}</button>; })}</div></Plate>
    <Plate title={date(pick, { weekday: 'long', day: 'numeric', month: 'long' })} kind="record">{list.length + tasks.length ? <ul className="entries">{list.map((m, i) => <li key={i}><span><Link href={m.href}>{own(m.text)}</Link><small>{m.kind}</small></span></li>)}{tasks.map((t) => <li key={t.id}><span>{own(t.data.title)}<small>{t.data.state === 'done' ? 'Task, done' : 'Task'}</small></span></li>)}</ul> : <p>Nothing noted for this day.</p>}{fixed.length > 0 && <p className="muted">{fixed.map((e) => `${e.data.start} to ${e.data.end}`).join(', ')} is taken.</p>}</Plate>
    <Plate title="The sky that day" kind="astronomy"><dl className="facts"><div><dt>Tithi</dt><dd>{p.tithi.name}</dd></div><div><dt>Nakshatra</dt><dd>{p.nakshatra.name}</dd></div><div><dt>Yoga</dt><dd>{p.yoga.name}</dd></div><div><dt>Karana</dt><dd>{p.karana.name}</dd></div></dl>{sky.length > 0 && <ul className="lines">{sky.map((m) => <li key={m.id + m.ms}>{m.id} enters {SIGNS[m.to]}, {clock(m.ms)}</li>)}</ul>}<p className="muted small">Taken at noon where you live. For a big day, look first at who must be there, how long you need, and what has to be ready.</p></Plate></div>;
}
