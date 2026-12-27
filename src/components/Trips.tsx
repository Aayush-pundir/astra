'use client';
import { useState } from 'react';
import { Add, Bar, Entry, useAll, type Field } from '@/components/Keep';
import { AddTask, TaskItems } from '@/components/Tasks';
import { Button, Plate, StateNote } from '@/components/ui';
import { offsetAt } from '@/engine/time';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { CITIES } from '@/lib/cities';
import { cash } from '@/lib/money';
import type { InputOf, Rec } from '@/lib/records';
const TRIP: Field[] = [{ key: 'name', label: 'Name', need: true, max: 120 }, { key: 'place', label: 'Place', max: 120, list: CITIES.map((c) => c.name) }, { key: 'kind', label: 'Type', type: 'select', options: ['day', 'weekend', 'holiday', 'business', 'pilgrimage', 'abroad'] }, { key: 'start', label: 'From', type: 'date' }, { key: 'end', label: 'To', type: 'date' }, { key: 'budget', label: 'Budget', type: 'number', empty: true }, { key: 'plan', label: 'Plan and bookings', type: 'long', max: 4000 }];
const PACK: Record<string, string[]> = { day: ['Water and charger', 'Tickets'], weekend: ['Clothes for two days', 'Medicines you take', 'Charger'], holiday: ['Book the stay', 'Book travel', 'Medicines you take', 'Tell someone your plan'], business: ['Meeting papers', 'Laptop and charger', 'Keep receipts'], pilgrimage: ['Check opening days on the official site', 'Comfortable shoes', 'Medicines you take'], abroad: ['Check passport end date', 'Check visa rules on the official site', 'Travel insurance', 'Tell your bank'] };
/** Straight-line distance over a round Earth, in kilometres. Not a route. */
export const apart = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => { const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); };
export function TripsPage() {
  const { put, prefs, today } = useApp(), all = [...useAll('trip')].sort((a, b) => (a.data.start ?? '9').localeCompare(b.data.start ?? '9')), next = all.filter((t) => !t.data.done), past = all.filter((t) => t.data.done);
  return <div className="page"><h1>Trips</h1><p className="lead">Plan a trip, its money and what to pack. Astra has no live weather, traffic or bookings, and does not track where you are.</p><Plate title="Add a trip"><Add label="New trip" fields={TRIP} onSave={(v) => put('trip', { ...v, money: prefs.money, done: false } as InputOf<'trip'>, { day: null })} /></Plate>
    {next.length ? <Plate title="Coming up" kind="record"><ul className="cards">{next.map((t) => <Trip key={t.id} t={t} over={!!t.data.end && t.data.end < today} />)}</ul></Plate> : <StateNote state="empty" title="No trips planned">A day out counts too.</StateNote>}{past.length > 0 && <Plate title="Past trips" kind="record"><ul className="cards">{past.map((t) => <Trip key={t.id} t={t} over />)}</ul></Plate>}</div>;
}
function Trip({ t, over }: { t: Rec<'trip'>; over: boolean }) {
  const { put, home, book, date, now, today } = useApp(), x = t.data, there = CITIES.find((c) => c.name.toLowerCase() === x.place.toLowerCase()), spent = useAll('spent').filter((s) => s.data.trip === t.id), sum = spent.reduce((a, s) => a + s.data.amount, 0), list = [...book.values()].filter((r): r is Rec<'task'> => r.kind === 'task' && !r.deleted && (r.data as { project?: string }).project === t.id), have = new Set(list.map((l) => l.data.title)), [w, setW] = useState(''), [a, setA] = useState(''), gap = there ? (offsetAt(now, there.zone) - offsetAt(now, home.zone)) / 36e5 : 0;
  return <Entry r={t} fields={TRIP} name={x.name} sub={[x.place && own(x.place), x.start && date(x.start), x.end && `to ${date(x.end)}`].filter(Boolean).join(', ')} actions={<Button onClick={() => put('trip', { ...x, done: !x.done }, { id: t.id, day: null })}>{x.done ? 'Plan again' : over ? 'It is over' : 'Mark done'}<span className="sr">, {own(x.name)}</span></Button>}>
    {there && <p className="muted">About {apart(home, there)} km from {own(home.name)} in a straight line. {gap === 0 ? 'Same clock time.' : `Clocks there are ${Math.abs(gap)} h ${gap > 0 ? 'ahead' : 'behind'} now.`}</p>}{x.plan && <p className="pre">{own(x.plan)}</p>}
    {x.budget !== null && <><p>{cash(sum, x.money)} of {cash(x.budget, x.money)} spent</p><Bar share={Math.min(1, x.budget ? sum / x.budget : 1)} label={`${cash(sum, x.money)} of ${cash(x.budget, x.money)}`} /></>}
    <form className="inline" onSubmit={(e) => { e.preventDefault(); if (Number(a) > 0) { put('spent', { trip: t.id, what: w.trim(), amount: Number(a) }, { day: today }); setW(''); setA(''); } }}><label htmlFor={`sw-${t.id}`}>Spent on</label><input id={`sw-${t.id}`} value={w} maxLength={100} onChange={(e) => setW(e.target.value)} /><input aria-label="Amount spent" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} /><Button type="submit" disabled={!(Number(a) > 0)}>Add</Button></form>
    <details open={!over}><summary>To do and pack</summary>{list.length > 0 && <TaskItems list={list} />}<AddTask id={t.id} project={t.id} day={null} label="Add an item" /><div className="chips">{(PACK[x.kind] ?? []).filter((p) => !have.has(p)).map((p) => <button key={p} type="button" onClick={() => put('task', { title: p, state: 'open', top: false, hard: false, minutes: null, time: null, due: null, goal: null, project: t.id, from: [] }, { day: null })}>{p}<span className="sr">, add for {own(x.name)}</span></button>)}</div></details></Entry>;
}
