'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Add, Bar, Entry, Stat, useAll, type Field } from '@/components/Keep';
import { Scene } from '@/components/Scene';
import { Button, Choice, Plate, StateNote } from '@/components/ui';
import { EVENTS, sign, type Natal } from '@/engine/predict/core';
import { RECT, rectify, sensitivity, shifted, type Rectified } from '@/engine/predict/rectify';
import { SIGNS, varga } from '@/engine/vedic';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { support } from '@/lib/proof';
import { AREAS, type InputOf } from '@/lib/records';
import { pastEvents } from '@/lib/topics';
export const EVENT_FIELDS: Field[] = [{ key: 'title', label: 'What happened', need: true, max: 160 }, { key: 'day', label: 'When', type: 'date', need: true }, { key: 'event', label: 'Kind of event', type: 'select', options: EVENTS.map((e) => [e.id, e.name] as const), empty: true, need: false, hint: 'Choose one that fits its test. Leave it empty if none does.' }, { key: 'area', label: 'Area of life', type: 'select', options: AREAS, hint: 'Used only when no kind is chosen' }, { key: 'felt', label: 'How it felt, 1 hard to 5 good', type: 'number', empty: true, min: 1 }, { key: 'note', label: 'Notes', type: 'long' }];
const deg = (lon: number) => `${Math.floor(lon % 30)}° ${String(Math.floor((lon * 60) % 60)).padStart(2, '0')}′`, signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
/** Dated events, shared by the birth time and the proof page. */
export function EventList() {
  const { put, date, today, now, dayStart } = useApp(), all = [...useAll('life')].sort((a, b) => (b.day ?? '').localeCompare(a.day ?? '')), late = all.some((x) => x.day && dayStart(x.day) > now);
  return <Plate title="Dated events" kind="record" id="events"><p>Write only what you can date from a paper, a message or a photo. Add events that went against you too.</p><Add label="Add an event" fields={EVENT_FIELDS} start={{ day: today }} onSave={(v) => { const { day, ...d } = v as { day: string } & InputOf<'life'>; put('life', { ...d, event: d.event ?? '' }, { day }); }} />
    {late && <p className="muted small">Events in the future are not used.</p>}
    {all.length ? <ul className="cards">{all.map((x) => <Entry key={x.id} r={x} fields={EVENT_FIELDS.filter((f) => f.key !== 'day')} name={x.data.title} sub={<><span>{date(x.day!)}</span><span>, </span><span>{EVENTS.find((e) => e.id === x.data.event)?.name ?? x.data.area}</span></>} />)}</ul> : <StateNote state="empty" title="No events yet">Good ones: first job, a change of job, a wedding, moving city, a degree, a child, a large loan.</StateNote>}</Plate>;
}
/** The same few facts for two charts, next to each other. */
function Beside({ a, b, names }: { a: Natal; b: Natal; names: [string, string] }) {
  const { date } = useApp(), rows: [string, (n: Natal) => string][] = [['Clock time', (n) => n.birth.time ?? ''], ['Rising sign', (n) => SIGNS[sign(n.asc!)]], ['Rising degree', (n) => deg(n.asc!)], ['Rising sign of D9', (n) => SIGNS[varga(9, n.asc!)]], ['Rising sign of D10', (n) => SIGNS[varga(10, n.asc!)]], ['First change of dasha', (n) => date(n.dasha[1].start)]];
  return <div className="scroll" tabIndex={0} role="region" aria-label="The two charts side by side"><table><thead><tr><th scope="col">What</th>{names.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{rows.map(([k, f]) => <tr key={k}><th scope="row">{k}</th><td>{f(a)}</td><td>{f(b)}</td></tr>)}</tbody></table></div>;
}
function Fit({ r }: { r: Rectified }) {
  const c = r.candidates, lo = Math.min(...c.map((x) => x.z), 0), hi = Math.max(...c.map((x) => x.z), 1), m0 = c[0].minutes, m1 = c.at(-1)!.minutes, X = (m: number) => 10 + ((m - m0) / (m1 - m0)) * 620, Y = (z: number) => 150 - ((z - lo) / (hi - lo)) * 140;
  return <figure><svg viewBox="0 0 640 160" width="100%" role="img" aria-label="How well each birth time fits your events"><path d={`M10 ${Y(0)}H630`} stroke="var(--line)" /><path d={`M${X(0)} 5V155`} stroke="var(--muted)" strokeDasharray="4 4" /><polyline points={c.map((x) => `${X(x.minutes).toFixed(1)},${Y(x.z).toFixed(1)}`).join(' ')} fill="none" stroke="var(--gold)" strokeWidth="2" />{r.top && <circle cx={X(r.top.minutes)} cy={Y(r.top.z)} r="5" fill="var(--gold)" />}</svg>
    <figcaption className="muted">From {c[0].clock} to {c.at(-1)!.clock}. The dashed line is your recorded time. The dot is the best fit. The level line is what chance gives.</figcaption>
    <details><summary>All values</summary><div className="scroll" tabIndex={0} role="region" aria-label="Fit of each time"><table><thead><tr>{['Clock time', 'Minutes', 'Rising sign', 'Fit'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{c.map((x) => <tr key={x.minutes}><th scope="row">{x.clock}</th><td>{signed(x.minutes)}</td><td>{SIGNS[sign(x.asc)]}</td><td>{x.z.toFixed(2)}</td></tr>)}</tbody></table></div></details></figure>;
}
type Run = { at: 'idle' } | { at: 'going'; done: number } | { at: 'done'; result: Rectified; key: string; near: { a: Map<string, string[]>; b: Map<string, string[]> } | null } | { at: 'failed' };
function Search() {
  const { engine, natal, book, profile, dayStart, today } = useApp(), past = pastEvents(book, profile.place.zone), end = dayStart(today), [reach, setReach] = useState<number>(60), [run, setRun] = useState<Run>({ at: 'idle' }), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), titles = new Map(useAll('life').map((x) => [x.id, x.data.title])), usable = past.filter((x) => x.ms < end).length;
  const key = JSON.stringify([natal.ms, engine.settings, reach, past]); useEffect(() => () => clearTimeout(timer.current), []);
  const stop = () => { clearTimeout(timer.current); setRun({ at: 'idle' }); };
  const start = () => { const job = rectify(engine, natal, past, end, reach, reach === 30 ? 2 : 4), step = () => { try { const t = performance.now(); let s = job.next(); while (!s.done && performance.now() - t < 40) s = job.next(); if (s.done) { const r = s.value; setRun({ at: 'done', result: r, key, near: r.top ? { a: support(engine, natal, 0, past, r.from, r.to), b: support(engine, natal, r.top.minutes, past, r.from, r.to) } : null }); } else { setRun({ at: 'going', done: s.value }); timer.current = setTimeout(step, 0); } } catch { setRun({ at: 'failed' }); } }; setRun({ at: 'going', done: 0 }); timer.current = setTimeout(step, 0); };
  const r = run.at === 'done' && run.key === key ? run.result : null, base = r ? shifted(engine, natal, 0) : null, near = run.at === 'done' ? run.near : null, top = r?.top ?? null, best = top && shifted(engine, natal, top.minutes);
  return <Plate title="Compare nearby times" kind="tradition" id="compare"><p>Each time near yours gets its own chart. Then your dated events are laid over it. Random dates go through the same test, so luck can be seen.</p>
    <Choice label="How far to look" value={reach} onChange={(v) => { stop(); setReach(v); }} options={[{ value: 30, text: '30 minutes' }, { value: 60, text: '1 hour' }, { value: 120, text: '2 hours' }]} />
    {run.at === 'going' ? <div role="status"><Bar share={run.done} label="Comparing" /><div className="row"><span>Comparing times.</span><Button onClick={stop}>Stop</Button></div></div> : <div className="row"><Button look="solid" onClick={start} disabled={usable < RECT.minimum}>Compare times</Button></div>}
    {usable < RECT.minimum && <p className="muted">This needs at least {RECT.minimum} dated events in the past. You have {usable}.</p>}{run.at === 'failed' && <StateNote state="failed" title="The comparison stopped">Nothing was changed. Try a shorter range.</StateNote>}
    {r && (r.state === 'few' ? <StateNote state="empty" title="Not enough to compare">{r.why}</StateNote> : <><div role="status"><h3>{r.state === 'signal' ? 'One time fits better' : 'No time stands out'}</h3><p>{r.why}</p></div>
      <Stat items={[['Recorded time', natal.birth.time], ['Best fit', top!.clock], ['Difference in minutes', signed(top!.minutes)], ['Events used', r.used.length]]} />
      <ul className="lines"><li>{`Random dates fit as well or better in ${Math.round(r.p! * 100)} of 100 tries.`}</li><li>{`When one event was left out, the best time stayed close in ${Math.round(r.stable! * 100)} of 100 rounds.`}</li></ul><Fit r={r} />
      <h3>Side by side</h3>{r.state === 'none' && <p>The best fit is shown only so you can look at it. It is not a proposal.</p>}<Beside a={base!} b={best!} names={['Recorded time', 'Best fit']} />
      {near && <details><summary>Which events speak for each time</summary><div className="scroll" tabIndex={0} role="region" aria-label="Events and times"><table><thead><tr>{['Event', 'Recorded time', 'Best fit'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{r.used.map((id) => <tr key={id}><th scope="row">{own(titles.get(id))}</th>{[near.a, near.b].map((m, i) => <td key={i}>{m.get(id)?.length ? <><span>{m.get(id)!.join(', ')}</span></> : 'No method points here'}</td>)}</tr>)}</tbody></table></div></details>}
      <p><b>Your recorded time was not changed.</b> If you have another reason to trust the new time, such as a hospital paper, you can change it yourself in <Link href="/settings">Settings</Link>.</p><p>Do not use these same events later as proof that the new time is right. They were used to find it.</p></>)}
  </Plate>;
}
const SURE = { exact: 'Exact', about: 'About right', unknown: 'Not known' } as const;
export function BirthTimePage() {
  const { engine, natal } = useApp(), b = natal.birth, base = b.time === null ? null : natal.asc === null ? shifted(engine, natal, 0) : natal, rows = base ? sensitivity(engine, base) : [];
  const steady = rows.length ? [...rows].filter((x) => x.changed.some((c) => c === 'rising sign' || c === 'D9' || c === 'D10')).map((x) => Math.abs(x.minutes)).sort((x, y) => x - y)[0] : undefined;
  return <div className="page"><h1>Birth time</h1><Scene name="birthtime" /><p className="lead">A few minutes can move the rising degree and the dates of the dasha. Here you see how much, before you trust a date.</p>
    <Plate title="How sure the time is" kind="record" id="sure">{b.time === null ? <StateNote state="empty" title="No birth time is saved" action={<Link href="/settings">Settings</Link>}>Houses, the rising sign and most timing methods stay silent. Look for a birth paper, a hospital record or a family diary.</StateNote> : <><Stat items={[['Recorded time', b.time], ['How sure you were', SURE[b.certainty]], ['Rising sign', base && SIGNS[sign(base.asc!)]], ['Rising degree', base && deg(base.asc!)]]} /><p>{steady === undefined ? 'The rising sign, D9 and D10 stay the same within 30 minutes either way.' : `The first change in the rising sign, D9 or D10 comes at ${steady} minutes or less.`}</p>{b.certainty === 'unknown' && <p>You marked this time as not known, so the rest of Astra does not use it. The table below is only a trial.</p>}</>}</Plate>
    {rows.length > 0 && <Plate title="If the clock was wrong" kind="astronomy" id="wrong"><div className="scroll" tabIndex={0} role="region" aria-label="What moves with the time"><table><thead><tr>{['Minutes', 'Clock time', 'Rising degree moves', 'Dasha dates move, in days', 'What changes'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((x) => <tr key={x.minutes}><th scope="row">{signed(x.minutes)}</th><td>{x.clock}</td><td>{`${signed(+x.ascMove.toFixed(1))}°`}</td><td>{signed(x.dashaDays)}</td><td>{x.changed.length ? x.changed.map((c, i) => <span key={c}>{i > 0 && ', '}<span>{c}</span></span>) : 'Nothing here'}</td></tr>)}</tbody></table></div><p className="muted small">D9, D10 and D60 are the rising signs of those divided charts. D60 changes every two minutes or so, which is why it is not used for dates.</p></Plate>}
    {b.time !== null && <><EventList /><Search /></>}</div>;
}
