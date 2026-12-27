'use client';
import { Scene } from '@/components/Scene';
import { useState } from 'react';
import { AddTask, TaskItems, useTasks } from '@/components/Tasks';
import { Button, Plate, StateNote } from '@/components/ui';
import { useApp } from '@/lib/app';
import { WORK_KINDS } from '@/lib/day';
import { alive, type DataOf, type Rec } from '@/lib/records';
import { own } from '@/i18n/core';
type WorkKind = DataOf<'project'>['kind'];
/** Work items with their dates and steps. Nothing here is read from an employer's system. */
export function WorkPage() {
  const { book, put, today } = useApp(), all = alive(book, 'project'), open = all.filter((p) => !p.data.done).sort((a, b) => (a.data.due ?? '9').localeCompare(b.data.due ?? '9')), done = all.filter((p) => p.data.done), loose = alive(book, 'task').filter((t) => t.day === null && t.data.state === 'open' && !t.data.project), [name, setName] = useState(''), [kind, setKind] = useState<WorkKind>('deliverable'), [due, setDue] = useState('');
  return <div className="page"><h1>Work</h1><Scene name="tasks" /><p className="lead">Keep each piece of work with its date and steps. Astra knows only what you type, never your company’s systems.</p>
    <Plate title="Add work"><form className="goal-form" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { put('project', { name: name.trim(), kind, due: due || null, note: '', done: false }, { day: null }); setName(''); setDue(''); } }}><label className="field">Name<input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="Quarterly report" /></label><label className="field">Type<select value={kind} onChange={(e) => setKind(e.target.value as WorkKind)}>{(Object.keys(WORK_KINDS) as WorkKind[]).map((k) => <option key={k} value={k}>{WORK_KINDS[k][0]}</option>)}</select></label><label className="field">Due (optional)<input type="date" min={today} value={due} onChange={(e) => setDue(e.target.value)} /></label><Button type="submit" look="solid" disabled={!name.trim()}>Add</Button></form></Plate>
    {open.length ? open.map((p) => <Item key={p.id} p={p} />) : <StateNote state="empty" title="No open work">Add a deliverable, a report, an audit or a meeting to prepare for.</StateNote>}
    <Plate title="Tasks without a date" kind="record">{loose.length ? <TaskItems list={loose} /> : <p className="muted">None waiting.</p>}<AddTask id="loose" day={null} label="Add one for later" /></Plate>
    {done.length > 0 && <Plate title="Finished work" kind="record"><ul className="entries">{done.map((p) => <li key={p.id}><span>{own(p.data.name)}</span><Button look="quiet" aria-label={`Open again, ${own(p.data.name)}`} onClick={() => put('project', { ...p.data, done: false }, { id: p.id, day: null })}>Open again</Button></li>)}</ul></Plate>}
  </div>;
}
function Item({ p }: { p: Rec<'project'> }) {
  const { book, put, remove, today, date } = useApp(), { add } = useTasks(), steps = alive(book, 'task').filter((t) => t.data.project === p.id && t.data.state !== 'dropped').sort((a, b) => Number(a.data.state === 'done') - Number(b.data.state === 'done') || a.at - b.at), [note, setNote] = useState<string | null>(null), [word, list] = WORK_KINDS[p.data.kind], left = p.data.due ? Math.round((Date.parse(p.data.due) - Date.parse(today)) / 864e5) : null, have = new Set(steps.map((t) => t.data.title)), more = list.filter((x) => !have.has(x)), save = (x: Partial<DataOf<'project'>>) => put('project', { ...p.data, ...x }, { id: p.id, day: null });
  return <Plate id={`work-${p.id.toLowerCase().replace(/[^a-z0-9]/g, '')}`} title={own(p.data.name)} action={<span className="muted">{word}</span>}>
    <p className={left !== null && left < 0 ? 'err' : 'muted'}>{left === null ? 'No date' : `Due ${date(p.data.due!, { day: 'numeric', month: 'short' })}, ${left < 0 ? `${-left} ${left === -1 ? 'day' : 'days'} ago` : left === 0 ? 'today' : `in ${left} ${left === 1 ? 'day' : 'days'}`}`}{steps.length > 0 && `. ${steps.filter((t) => t.data.state === 'done').length} of ${steps.length} steps done`}</p>
    {steps.length > 0 && <TaskItems list={steps} />}<AddTask id={p.id} project={p.id} day={null} label="Add a step" />
    {more.length > 0 && <details><summary>Common preparation steps</summary><ul className="entries">{more.map((x) => <li key={x}><span>{x}</span><Button aria-label={`Add step, ${x}`} onClick={() => add(x, { project: p.id }, null)}>Add</Button></li>)}</ul><p className="muted small">Written for Astra from common practice. Not a standard, and not professional advice.</p></details>}
    <details><summary>Notes and decisions</summary><label className="sr" htmlFor={`n-${p.id}`}>Notes for {own(p.data.name)}</label><textarea id={`n-${p.id}`} rows={4} maxLength={1000} value={note ?? p.data.note} onChange={(e) => setNote(e.target.value)} placeholder="What was decided, by whom, and why" /><div className="row"><Button disabled={note === null || note === p.data.note} onClick={() => { save({ note: note! }); setNote(null); }}>Save notes</Button></div></details>
    <div className="row"><Button onClick={() => save({ done: true })}>Mark finished</Button><Button look="quiet" onClick={() => remove([p.id, ...steps.map((t) => t.id)])}>Delete with its steps<span className="sr">, {own(p.data.name)}</span></Button></div></Plate>;
}
