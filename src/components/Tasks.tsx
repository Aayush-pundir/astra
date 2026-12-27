'use client';
import { useState } from 'react';
import { Button, Plate } from '@/components/ui';
import { addDays } from '@/engine/time';
import { useApp } from '@/lib/app';
import { leftOver, suggest, tasksOn, usual, type Task } from '@/lib/day';
import { alive, type DataOf } from '@/lib/records';
import { own } from '@/i18n/core';

const LENGTHS = [10, 15, 25, 30, 45, 60, 90, 120, 180, 240], length = (n: number) => (n < 60 ? `${n} min` : `${n / 60} h`.replace('.5', '½'));
const NEW: Omit<DataOf<'task'>, 'title'> = { state: 'open', top: false, hard: false, minutes: null, time: null, due: null, goal: null, project: null, from: [] };
/** Every change to a task goes through here, so a day it was put off from is always remembered. */
export function useTasks() {
  const { book, today, put, remove } = useApp();
  return {
    add: (title: string, p: Partial<DataOf<'task'>> = {}, day: string | null = today) => put('task', { ...NEW, ...p, title: title.trim() }, { day }),
    save: (t: Task, p: Partial<DataOf<'task'>>) => put('task', { ...t.data, ...p }, { id: t.id, day: t.day }),
    move: (t: Task, to: string | null) => put('task', { ...t.data, top: false, time: null, from: t.day && to !== t.day ? [...t.data.from.filter((d) => d !== t.day), t.day].slice(-60) : t.data.from }, { id: t.id, day: to }),
    drop: (t: Task) => put('task', { ...t.data, state: 'dropped' }, { id: t.id, day: t.day }), remove: (t: Task) => remove([t.id]),
    tops: tasksOn(book, today).filter((t) => t.data.top && t.data.state !== 'dropped').length,
  };
}
export function AddTask({ day, label = 'Add a task', project = null, id = 'task' }: { day?: string | null; label?: string; project?: string | null; id?: string }) {
  const { today } = useApp(), { add } = useTasks(), [title, setTitle] = useState('');
  return <form className="inline" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { add(title, { project }, day === undefined ? today : day); setTitle(''); } }}><label htmlFor={`add-${id}`}>{label}</label><input id={`add-${id}`} value={title} maxLength={140} onChange={(e) => setTitle(e.target.value)} placeholder="Call the bank" /><Button type="submit" disabled={!title.trim()}>Add</Button></form>;
}
export function TaskRow({ t }: { t: Task }) {
  const { book, today, date } = useApp(), { save, move, drop, remove, tops } = useTasks(), [open, setOpen] = useState(false), d = t.data, done = d.state === 'done', goals = alive(book, 'goal').filter((g) => !g.data.done || g.id === d.goal), work = alive(book, 'project').filter((p) => !p.data.done || p.id === d.project), [note, setNote] = useState(d.note ?? '');
  const meta = [d.top && 'Top three', d.hard && 'Not to be put off', d.time, d.minutes && length(d.minutes), d.due && `due ${date(d.due, { day: 'numeric', month: 'short' })}`, work.find((p) => p.id === d.project)?.data.name, d.from.length > 0 && !done && `put off ${d.from.length}×`, d.note].filter(Boolean).join(', ');
  return <li data-done={done || undefined}><div className="task"><button type="button" role="checkbox" aria-checked={done} onClick={() => save(t, { state: done ? 'open' : 'done' })}><i aria-hidden="true" /><span>{own(d.title)}{meta && <small>{meta}</small>}</span></button><Button look="quiet" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'More'}<span className="sr"> about {own(d.title)}</span></Button></div>
    {open && <div className="task-more">
      <div className="chips">{t.day === today && <button type="button" aria-pressed={d.top} disabled={!d.top && tops >= 3} onClick={() => save(t, { top: !d.top })}>{!d.top && tops >= 3 ? 'Three chosen already' : 'Top three'}</button>}<button type="button" aria-pressed={d.hard} onClick={() => save(t, { hard: !d.hard })}>Not to be put off</button></div>
      <div className="task-fields"><label className="field">Takes<select value={d.minutes ?? ''} onChange={(e) => save(t, { minutes: e.target.value ? +e.target.value : null })}><option value="">Not set</option>{LENGTHS.map((n) => <option key={n} value={n}>{length(n)}</option>)}</select></label>
        <label className="field">At a fixed time<input type="time" value={d.time ?? ''} onChange={(e) => save(t, { time: e.target.value || null })} /></label>
        <label className="field">Due<input type="date" value={d.due ?? ''} onChange={(e) => save(t, { due: e.target.value || null })} /></label>
        {goals.length > 0 && <label className="field">For goal<select value={d.goal ?? ''} onChange={(e) => save(t, { goal: e.target.value || null })}><option value="">None</option>{goals.map((g) => <option key={g.id} value={g.id}>{own(g.data.title)}</option>)}</select></label>}
        {work.length > 0 && <label className="field">Part of<select value={d.project ?? ''} onChange={(e) => save(t, { project: e.target.value || null })}><option value="">None</option>{work.map((p) => <option key={p.id} value={p.id}>{own(p.data.name)}</option>)}</select></label>}</div>
      <form className="inline" onSubmit={(e) => { e.preventDefault(); save(t, { note: note.trim() || undefined }); }}><label htmlFor={`note-${t.id}`}>Note, or the next step</label><input id={`note-${t.id}`} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} /><Button type="submit" disabled={note === (d.note ?? '')}>Save</Button></form>
      <div className="row">{t.day !== today && <Button onClick={() => move(t, today)}>Do today</Button>}{t.day !== null && <><Button onClick={() => move(t, addDays(today, 1))}>Tomorrow</Button><Button onClick={() => move(t, null)}>No date</Button></>}<Button look="quiet" onClick={() => drop(t)}>Let it go</Button><Button look="quiet" onClick={() => remove(t)}>Delete</Button></div></div>}</li>;
}
export const TaskItems = ({ list }: { list: Task[] }) => <ul className="habits tasks">{list.map((t) => <TaskRow key={t.id} t={t} />)}</ul>;
/** The list that stays beside every part of the day. */
export function TodayTasks() {
  const { book, today, date } = useApp(), { save, move, tops } = useTasks(), list = tasksOn(book, today).filter((t) => t.data.state !== 'dropped'), old = leftOver(book, today), open = list.filter((t) => t.data.state === 'open'), hint = tops < 3 ? suggest(list, today).slice(0, 3 - tops) : [], most = usual(book, today);
  return <Plate title="Tasks today" kind="record" className="task-list">
    {list.length ? <><p className="muted">{list.length - open.length} of {list.length} done</p><TaskItems list={list} /></> : <p className="muted">Nothing planned yet.</p>}
    <AddTask />
    {most !== null && open.length > most + 2 && <p className="muted">{open.length} are open. On most days you finish about {most}. Consider moving some.</p>}
    {hint.length > 0 && list.length > 1 && <div className="hint"><h3>Suggested for your top three</h3><ul className="entries">{hint.map(({ task, why }) => <li key={task.id}><span>{own(task.data.title)}<small>{why}</small></span><Button aria-label={`Choose, ${own(task.data.title)}`} onClick={() => save(task, { top: true })}>Choose</Button></li>)}</ul></div>}
    {old.length > 0 && <div className="hint"><h3>Still open from before</h3><ul className="entries">{old.slice(-5).map((t) => <li key={t.id}><span>{own(t.data.title)}<small>From {date(t.day!, { weekday: 'short', day: 'numeric', month: 'short' })}</small></span><span className="row"><Button aria-label={`Do today, ${own(t.data.title)}`} onClick={() => move(t, today)}>Do today</Button><Button look="quiet" aria-label={`No date, ${own(t.data.title)}`} onClick={() => move(t, null)}>No date</Button></span></li>)}</ul>{old.length > 5 && <p className="muted small">And {old.length - 5} older.</p>}</div>}
  </Plate>;
}
