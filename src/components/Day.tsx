'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { AddTask, TaskItems, TodayTasks, useTasks } from '@/components/Tasks';
import { RateDay } from '@/components/Journal';
import { Button, Choice, KindTag, Plate, StateNote, Switch } from '@/components/ui';
import { addDays, offsetAt } from '@/engine/time';
import { useApp } from '@/lib/app';
import { hours } from '@/lib/astro';
import { DAY_TYPES, PARTS, SMALL_HOURS, eventsOn, intention, mins, mustDo, partAt, quietGoal, quietHabit, routineProblem, running, schedule, story, tasksOn, type DayType, type Part } from '@/lib/day';
import { alive, type DataOf, type Prefs, type Routine } from '@/lib/records';
import { own as said } from '@/i18n/core';

const five = (lo: string, hi: string) => [1, 2, 3, 4, 5].map((n) => ({ value: n, text: String(n), hint: n === 1 ? lo : n === 5 ? hi : undefined }));
/** After midnight and before 4 am the person is still finishing the day before. */
export function useDay() {
  const app = useApp(), min = Math.floor(((app.now + offsetAt(app.now, app.home.zone)) % 864e5) / 6e4), d = min < SMALL_HOURS ? addDays(app.today, -1) : app.today;
  const plan: DataOf<'plan'> = alive(app.book, 'plan').find((p) => p.day === d)?.data ?? { type: null, learn: '', avoid: '', block: '' };
  return { ...app, min, d, part: partAt(min, app.prefs.routine), plan, setPlan: (p: Partial<DataOf<'plan'>>) => app.put('plan', { ...plan, ...p }, { id: `plan-${d}`, day: d }), setRoutine: (p: Partial<Routine>) => app.put('prefs', { ...app.prefs, routine: { ...app.prefs.routine, ...p } }, { id: 'prefs', day: null, quiet: true }), clockOf: (m: number) => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; } };
}
/** One line the person writes. Shown as text once saved. */
function Line({ id, label, value, onSave, hint, max = 140, near }: { id: string; label: string; value: string; onSave: (v: string) => void; hint?: string; max?: number; near?: ReactNode }) {
  const [text, setText] = useState(''), [edit, setEdit] = useState(false);
  return value && !edit ? <div className="line-set"><span className="muted">{label}</span><p>{value}</p><Button look="quiet" aria-label={`Change, ${label}`} onClick={() => { setText(value); setEdit(true); }}>Change</Button></div>
    : <form className="inline" onSubmit={(e) => { e.preventDefault(); if (text.trim() || value) { onSave(text.trim()); setEdit(false); setText(''); } }}><label htmlFor={id}>{label}</label><input id={id} value={text} maxLength={max} onChange={(e) => setText(e.target.value)} placeholder={hint} /><Button type="submit" disabled={!text.trim() && !value}>Save</Button>{near}</form>;
}
const Feel = ({ name, label, lo, hi }: { name: 'energy' | 'mood'; label: string; lo: string; hi: string }) => { const { d, day, put } = useDay(); return <div><Choice label={label} value={day(d)[name]} onChange={(value) => put('feel', { key: name, value }, { day: d })} options={five(lo, hi)} /><p className="muted small">1 is {lo}, 5 is {hi}</p></div>; };
/** A check-in is asked once. After it is answered or skipped it stays closed. */
function CheckIn({ part, title, children, done }: { part: DataOf<'check'>['part']; title: string; children: ReactNode; done: string }) {
  const { book, d, put, remove } = useDay(), id = `check-${d}-${part}`, was = alive(book, 'check').find((c) => c.id === id)?.data;
  if (was) return <p className="checked"><span>{was.skipped ? 'Check-in skipped.' : done}</span> <Button look="quiet" onClick={() => remove([id])}>Open it again</Button></p>;
  return <div className="checkin"><h3>{title}</h3>{children}<div className="row"><Button look="solid" onClick={() => put('check', { part, skipped: false }, { id, day: d })}>Done</Button><Button look="quiet" onClick={() => put('check', { part, skipped: true }, { id, day: d })}>Skip</Button></div></div>;
}

function Morning() {
  const { book, d, day, put, plan, setPlan, prefs } = useDay(), s = day(d), list = tasksOn(book, d), first = list.find((t) => t.data.top && t.data.state === 'open')?.data.title ?? null, must = mustDo(list, d), goal = quietGoal(book, d), habit = quietHabit(book, d), prev = alive(book, 'plan').filter((p) => p.day! < d && p.data.avoid).at(-1)?.data.avoid, intent = alive(book, 'intent').find((r) => r.day === d)?.data.text ?? '', idea = intention(plan.type, first, plan.avoid || null), { add } = useTasks(), setIntent = (text: string) => { if (text) put('intent', { text }, { id: `intent-${d}`, day: d }); };
  return <>
    {prefs.sky && <SkyLine />}
    <CheckIn part="morning" title="Four quick questions" done="Morning check-in done.">
      <Choice label="What kind of day is it?" value={plan.type} onChange={(type: DayType) => setPlan({ type })} options={(Object.keys(DAY_TYPES) as DayType[]).map((value) => ({ value, text: DAY_TYPES[value].split(' ')[0] }))} />
      <Choice label="About how many hours did you sleep?" value={s.sleep === null ? null : Math.round(s.sleep / 60)} onChange={(h) => put('sleep', { minutes: h * 60, quality: s.quality }, { id: `sleep-${d}`, day: d })} options={[4, 5, 6, 7, 8, 9].map((value) => ({ value, text: String(value), hint: 'hours' }))} />
      <Feel name="energy" label="How is your energy?" lo="drained" hi="full" />
      {!list.length && <AddTask id="first" label="What matters most today?" day={d} />}
    </CheckIn>
    <div className="direction"><h3>Direction for today</h3>
      {plan.type === 'recovery' || (s.energy !== null && s.energy <= 2) ? <p>{plan.type === 'recovery' ? 'You chose recovery.' : 'Your energy is low.'} The plan leaves longer breaks. Keep the top task and let the rest wait.</p> : null}
      <dl className="facts">
        <div><dt>First</dt><dd>{first ?? <span className="muted">Choose a top task in your list</span>}</dd></div>
        {must && must.task.data.title !== first && <div><dt>Not to put off</dt><dd>{said(must.task.data.title)} <span className="muted">({must.why.toLowerCase()})</span></dd></div>}
        {goal && <div><dt>Needs a look</dt><dd>“{said(goal.data.title)}” has had no task this week. <Button look="quiet" onClick={() => add(`One small step: ${goal.data.title}`.slice(0, 140), { goal: goal.id }, d)}>Add a small step</Button></dd></div>}
        {habit && <div><dt>Habit</dt><dd>{said(habit.habit.data.name)} <span className="muted">(done on {habit.days} of the last 7 days)</span> <Button look="quiet" aria-label={`Done, ${said(habit.habit.data.name)}`} onClick={() => put('done', { habit: habit.habit.id }, { id: `done-${habit.habit.id}-${d}`, day: d })}>Done</Button></dd></div>}
      </dl>
      <Line id="learn" label="One thing to learn" value={plan.learn} onSave={(learn) => setPlan({ learn })} hint="Read ten pages on valuation" />
      <Line id="avoid" label="One distraction to keep away" value={plan.avoid} max={80} onSave={(avoid) => setPlan({ avoid })} hint="Reels" near={prev && !plan.avoid ? <Button look="quiet" onClick={() => setPlan({ avoid: prev })}>Same as before: {prev}</Button> : null} />
      <Line key={intent} id="intent" label="Intention for today" value={intent} max={120} onSave={setIntent} hint="Finish one pending task" near={idea && !intent ? <Button look="quiet" onClick={() => setIntent(idea.slice(0, 120))}>Use {idea}</Button> : null} />
    </div>
    <Schedule />
  </>;
}
function SkyLine() {
  const { engine, natal, now, home, d, clock } = useDay(), p = engine.panchang(now, home), t = engine.dayTimes(d, home), per = engine.periodNow(natal, now);
  return <p className="skyline"><KindTag kind="astronomy" />{t && <>Sun {clock(t.rise)} to {clock(t.set)}. </>}{p.tithi.name}, Moon in {p.nakshatra.name}. <span className="nowrap"><KindTag kind="tradition" /></span>{per.md.lord} main period, {per.ad.lord} sub-period.</p>;
}
/** The day laid out. It plans only inside the hours the person allowed, around events they typed. */
export function Schedule() {
  const { book, d, min, today, day, plan, prefs, put, remove, setRoutine, clockOf } = useDay(), r = prefs.routine, events = eventsOn(book, d), [title, setTitle] = useState(''), [start, setStart] = useState('10:00'), [end, setEnd] = useState('11:00'), [from, setFrom] = useState('09:30'), [to, setTo] = useState('18:30'), bad = mins(end) <= mins(start);
  const e = day(d).energy, set = r.from !== null && r.to !== null, p = schedule({ from: set ? mins(r.from!) : 0, to: set ? mins(r.to!) : 0, now: d === today ? min : 1440, events, tasks: tasksOn(book, d), gentle: plan.type === 'recovery' || (e !== null && e <= 2) });
  return <div className="schedule"><h3>Schedule</h3>
    {p.blocks.length > 0 && <ol className="blocks">{p.blocks.map((b) => <li key={b.id} data-kind={b.kind} data-now={d === today && min >= b.start && min < b.end ? '' : undefined}><time>{clockOf(b.start)}</time><span>{said(b.title)}<small>{b.kind === 'event' ? 'Fixed' : 'Task'}{b.end > b.start ? `, until ${clockOf(b.end)}` : ''}</small></span>{b.kind === 'event' && <Button look="quiet" aria-label={`Remove ${said(b.title)}`} onClick={() => remove([b.id])}>Remove</Button>}</li>)}</ol>}
    {p.clash && <p className="err">Two fixed items overlap.</p>}
    {set && p.left.length > 0 && <p>Does not fit in the hours left: {p.left.map((t) => said(t.data.title)).join(', ')}.</p>}
    {p.unsized.length > 0 && <p className="muted">{p.unsized.length} {p.unsized.length === 1 ? 'task has' : 'tasks have'} no length yet. Set “Takes” under More to place {p.unsized.length === 1 ? 'it' : 'them'}.</p>}
    {set ? <p className="muted">Planned only between {clockOf(mins(r.from!))} and {clockOf(mins(r.to!))}. <Button look="quiet" onClick={() => setRoutine({ from: null, to: null })}>Change hours</Button></p>
      : <form className="inline hours" onSubmit={(x) => { x.preventDefault(); if (mins(to) > mins(from)) setRoutine({ from, to }); }}><p>Which hours may Astra plan? It will not assume you are free.</p><label className="field">From<input type="time" value={from} onChange={(x) => setFrom(x.target.value)} /></label><label className="field">To<input type="time" value={to} onChange={(x) => setTo(x.target.value)} /></label><Button type="submit" disabled={!from || !to || mins(to) <= mins(from)}>Set hours</Button></form>}
    <details><summary>Add something fixed</summary><form className="inline hours" onSubmit={(x) => { x.preventDefault(); if (title.trim() && !bad) { put('event', { title: title.trim(), start, end }, { day: d }); setTitle(''); } }}><label className="field wide">What<input value={title} maxLength={140} onChange={(x) => setTitle(x.target.value)} placeholder="Review meeting" /></label><label className="field">Starts<input type="time" value={start} onChange={(x) => setStart(x.target.value)} /></label><label className="field">Ends<input type="time" value={end} onChange={(x) => setEnd(x.target.value)} /></label><Button type="submit" disabled={!title.trim() || !start || !end || bad}>Add</Button></form><p className="muted small">No calendar is connected. Astra knows only what you type here.</p></details>
  </div>;
}
function Focus() {
  const { book, d, put, now } = useDay(), { save } = useTasks(), live = running(book, now), open = tasksOn(book, d).filter((t) => t.data.state === 'open'), [task, setTask] = useState(''), [len, setLen] = useState(25), [rest, setRest] = useState(0), [, tick] = useState(0), total = story(book, d).focus;
  useEffect(() => { if (!live) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [live]);
  if (live) { // eslint-disable-next-line react-hooks/purity -- a clock has to read the time
    const past = Date.now() - live.at, left = Math.max(0, live.data.planned * 6e4 - past), t = open.find((x) => x.id === live.data.task), end = (m: number) => { put('focus', { ...live.data, minutes: m }, { id: live.id, day: live.day, quiet: true }); if (m) setRest(live.data.planned >= 45 ? 10 : 5); };
    return <div className="focus on"><h3>{t ? said(t.data.title) : 'Focus'}</h3>{left ? <><p className="timer"><span className="sr">Time left </span>{Math.floor(left / 6e4)}:{String(Math.floor(left / 1000) % 60).padStart(2, '0')}</p><progress max={live.data.planned * 6e4} value={past} aria-label="Session progress" /><div className="row"><Button onClick={() => end(Math.floor(past / 6e4))}>Stop here</Button></div></>
      : <><p>{live.data.planned} minutes are over. How did it go?</p><div className="row">{t && <Button look="solid" onClick={() => { end(live.data.planned); save(t, { state: 'done' }); }}>Task finished</Button>}<Button onClick={() => end(live.data.planned)}>{t ? 'More to do' : 'I stayed with it'}</Button><Button look="quiet" onClick={() => end(0)}>Do not count it</Button></div></>}</div>;
  }
  return <div className="focus"><h3>Focus session</h3>{rest > 0 && <p role="status">Good. Take about {rest} minutes away from the screen.</p>}
    <div className="controls"><label className="field">On<select value={open.some((t) => t.id === task) ? task : ''} onChange={(e) => setTask(e.target.value)}><option value="">Nothing in particular</option>{open.map((t) => <option key={t.id} value={t.id}>{said(t.data.title)}</option>)}</select></label><Choice label="Minutes" value={len} onChange={setLen} options={[15, 25, 50].map((value) => ({ value, text: String(value) }))} /></div>
    <div className="row"><Button look="solid" onClick={() => { put('focus', { task: open.some((t) => t.id === task) ? task : null, planned: len, minutes: null }, { day: d, quiet: true }); setRest(0); }}>Start</Button><span className="muted">{total === null ? 'No sessions yet today' : `${total} minutes of focus today`}</span></div></div>;
}
const Work = () => <><Focus /><Schedule /><p><Link href="/work">Work items, deadlines and preparation lists</Link></p></>;
function Midday() {
  const { book, d, plan, setPlan } = useDay(), s = story(book, d), top = s.open.filter((t) => t.data.top);
  return <><p className="verdict">{s.done.length + s.open.length === 0 ? 'No tasks were planned today.' : `${s.done.length} done, ${s.open.length} open.`}{top.length > 0 && ` Still in your top three: ${top.map((t) => said(t.data.title)).join(', ')}.`}</p>
    <CheckIn part="midday" title="Has anything changed?" done="Midday check-in done."><Feel name="energy" label="How is your energy now?" lo="drained" hi="full" /><Line id="block" label="Is anything blocking you?" value={plan.block} max={300} onSave={(block) => setPlan({ block })} hint="Waiting for a reply" /><p className="muted small">Tick, move or drop tasks in your list. The schedule below follows at once.</p></CheckIn>
    <Schedule /></>;
}
/** The day in numbers, from records only. What was not recorded says so. */
export function DayFacts({ d }: { d: string }) {
  const { book } = useApp(), s = story(book, d), n = s.sum, rows: [string, string | null][] = [['Tasks', s.done.length + s.open.length + s.moved.length ? `${s.done.length} done, ${s.open.length} open, ${s.moved.length} put off` : null], ['Focus', s.focus === null ? null : `${s.focus} min`], ['Habits', s.habits.all && (s.habits.done || n.rating !== null) ? `${s.habits.done} of ${s.habits.all}` : null], ['Sleep', n.sleep === null ? null : hours(n.sleep)], ['Energy', n.energy === null ? null : `${n.energy} of 5`], ['Mood', n.mood === null ? null : `${n.mood} of 5`], ['Water', n.water === null ? null : `${n.water.toLocaleString('en-IN')} ml`], ['Food', n.meals === null ? null : n.meals.join(', ') || 'Nothing eaten'], ['Movement', n.move === null ? null : `${n.move} min`]];
  return <dl className="tiny day-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'none'}>{v ?? 'Not logged'}</dd></div>)}</dl>;
}
const ASK = [['event', 'One thing worth remembering', 'The review went better than expected'], ['lesson', 'One lesson', 'Start the hard part before lunch'], ['win', 'Something you did well', 'Closed the report on time'], ['hard', 'Something unexpected', 'A meeting ran two hours over']] as const;
function Evening() {
  const { book, d, put } = useDay(), { move } = useTasks(), s = story(book, d), rv = s.review ?? { event: '', lesson: '', win: '', hard: '' }, next = addDays(d, 1);
  return <><DayFacts d={d} />
    <CheckIn part="evening" title="Close the day" done="Evening review done."><Feel name="mood" label="How is your mood?" lo="low" hi="high" />
      {ASK.slice(0, 2).map(([k, label, hint]) => <Line key={k} id={`rv-${k}`} label={label} value={rv[k]} max={500} hint={hint} onSave={(v) => put('review', { ...rv, [k]: v }, { id: `review-${d}`, day: d })} />)}
      <details><summary>Two more, if you like</summary>{ASK.slice(2).map(([k, label, hint]) => <Line key={k} id={`rv-${k}`} label={label} value={rv[k]} max={500} hint={hint} onSave={(v) => put('review', { ...rv, [k]: v }, { id: `review-${d}`, day: d })} />)}</details></CheckIn>
    {s.open.length > 0 && <div className="hint"><h3>{s.open.length} still open</h3><p className="muted">Decide now, so they do not follow you to bed.</p><div className="row"><Button onClick={() => s.open.forEach((t) => move(t, next))}>Move {s.open.length === 1 ? 'it' : 'all'} to tomorrow</Button></div></div>}
    <h3 className="gap">Rate the day</h3><RateDay d={d} /></>;
}
const WIND = ['Phone away from the bed', 'Lights low', 'Read a few pages', 'Lay out clothes for tomorrow', 'Slow breathing for five minutes'];
function Night() {
  const { book, d, date, prefs, setRoutine, clockOf } = useDay(), s = story(book, d), next = addDays(d, 1), list = tasksOn(book, next).filter((t) => t.data.state === 'open'), ev = eventsOn(book, next), w = prefs.routine.wind, [own, setOwn] = useState(''), helped = [...new Set(s.done.map((t) => alive(book, 'goal').find((g) => g.id === t.data.goal)?.data.title).filter(Boolean))], toggle = (x: string) => setRoutine({ wind: w.includes(x) ? w.filter((y) => y !== x) : [...w, x].slice(0, 8) });
  return <><p className="verdict">{s.done.length ? `You finished ${s.done.length} ${s.done.length === 1 ? 'task' : 'tasks'}: ${s.done.slice(0, 3).map((t) => said(t.data.title)).join(', ')}${s.done.length > 3 ? ' and more' : ''}.` : 'No task was ticked today. That is information, not a verdict on you.'}{helped.length > 0 && ` This moved: ${helped.join(', ')}.`}</p>
    {s.review?.win && <p>You did well: {said(s.review.win)}</p>}{s.review?.lesson && <p>Today’s lesson: {s.review.lesson}</p>}
    <h3 className="gap">Tomorrow, {date(next, { weekday: 'long' })}</h3>{ev.length > 0 && <ul className="lines">{ev.map((e) => <li key={e.id}>{clockOf(mins(e.data.start))}, {said(e.data.title)}</li>)}</ul>}{list.length ? <TaskItems list={list} /> : <p className="muted">Nothing planned yet. One task is enough.</p>}<AddTask id="next" day={next} label="Add for tomorrow" />
    <h3 className="gap">Winding down</h3><p className="muted">Bed at {clockOf(mins(prefs.routine.bed))}. Keep only the steps you like.</p><div className="chips" role="group" aria-label="Wind-down steps">{[...new Set([...WIND, ...w])].map((x) => <button key={x} type="button" aria-pressed={w.includes(x)} onClick={() => toggle(x)}>{x}</button>)}</div>
    <form className="inline" onSubmit={(e) => { e.preventDefault(); if (own.trim() && !w.includes(own.trim())) toggle(own.trim()); setOwn(''); }}><label htmlFor="own-wind">Your own step</label><input id="own-wind" value={own} maxLength={80} onChange={(e) => setOwn(e.target.value)} /><Button type="submit" disabled={!own.trim() || w.length >= 8}>Add</Button></form></>;
}
const BODY: Record<Part, () => ReactNode> = { morning: Morning, work: Work, midday: Midday, evening: Evening, night: Night };
export function DayFlow() {
  const { part, book, d, today, date, plan } = useDay(), [pick, setPick] = useState<Part | null>(null), view = pick ?? part, Here = BODY[view], checks = story(book, d).checks;
  return <div className="flow-grid"><Plate title={d === today ? 'Your day' : `Closing ${date(d, { weekday: 'long' })}`} kind="record" className="flow" action={plan.type && <span className="muted">{DAY_TYPES[plan.type]}</span>}>
    <ol className="parts">{PARTS.map(([p, name]) => { const c = checks.find((x) => x.data.part === p); return <li key={p}><button type="button" aria-pressed={view === p} aria-current={part === p ? 'step' : undefined} onClick={() => setPick(p)}><i data-done={c && !c.data.skipped ? '' : undefined} aria-hidden="true" />{name}{c && !c.data.skipped && <span className="sr">, checked in</span>}</button></li>; })}</ol>
    <div className="part" key={view}><Here /></div></Plate><TodayTasks /></div>;
}

/** Earlier days, read from the same records. */
export function DaysPage() {
  const { book, today, date } = useApp(), days = [...new Set([...book.values()].filter((r) => !r.deleted && r.day && r.day <= today && !['pred', 'seen', 'chat'].includes(r.kind)).map((r) => r.day!))].sort().reverse().slice(0, 90), [pick, setPick] = useState<string | null>(null), d = pick ?? days[0], full = (x: string) => date(x, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (!d) return <div className="page"><h1>Past days</h1><StateNote state="empty" title="No days yet">What you plan and record on Today appears here.</StateNote></div>;
  const s = story(book, d), rv = s.review, at = (list: string[]) => list.length ? <ul className="lines">{list.map((x, i) => <li key={i}>{x}</li>)}</ul> : null, none = <p className="muted">Nothing recorded.</p>, name = (t: { data: { title: string } }) => t.data.title;
  const energy = alive(book, 'feel').filter((f) => f.day === d && f.data.key === 'energy').map((f) => f.data.value), journal = alive(book, 'journal').find((r) => r.day === d)?.data.text;
  const parts: [string, ReactNode][] = [
    ['Morning', s.plan?.type || s.intent || s.sum.sleep !== null || s.plan?.learn ? at([s.plan?.type && DAY_TYPES[s.plan.type], s.sum.sleep !== null && `Slept ${hours(s.sum.sleep)}`, energy.length > 0 && `Energy ${energy.join(', then ')} of 5`, s.intent && `Intention: ${said(s.intent)}`, s.plan?.learn && `To learn: ${s.plan.learn}`, s.plan?.avoid && `Meant to keep away: ${s.plan.avoid}`].filter(Boolean) as string[]) : none],
    ['Work', s.done.length + s.events.length + (s.focus ?? 0) ? at([...s.events.map((e) => `${e.data.start} to ${e.data.end}, ${said(e.data.title)}`), ...s.done.map((t) => `Done: ${name(t)}`), ...(s.focus !== null ? [`${s.focus} minutes of focus`] : [])]) : none],
    ['Midday', s.plan?.block ? at([`Blocked by: ${s.plan.block}`]) : none],
    ['Evening', rv || s.open.length + s.moved.length + s.dropped.length || journal ? at([rv?.event, rv?.lesson && `Lesson: ${rv.lesson}`, rv?.win && `Did well: ${said(rv.win)}`, rv?.hard && `Unexpected: ${rv.hard}`, ...s.open.map((t) => `Left open: ${name(t)}`), ...s.moved.map((t) => `Put off: ${name(t)}`), ...s.dropped.map((t) => `Let go: ${name(t)}`), journal && `Journal: ${journal}`].filter(Boolean) as string[]) : none],
  ];
  return <div className="page"><h1>Past days</h1><div className="controls"><label className="field">Day<select value={d} onChange={(e) => setPick(e.target.value)}>{days.map((x) => <option key={x} value={x}>{full(x)}</option>)}</select></label></div>
    <div className="flow-grid"><Plate title={full(d)} kind="record"><ol className="story">{parts.map(([k, v]) => <li key={k}><h3>{k}</h3>{v}</li>)}</ol></Plate><Plate title="In numbers" kind="record"><DayFacts d={d} />{s.sum.rating !== null && <p>You rated the day {s.sum.rating} of 5.</p>}</Plate></div></div>;
}
export function RoutineForm({ prefs, save }: { prefs: Prefs; save: (p: Partial<Prefs>) => void }) {
  const r = prefs.routine, [f, setF] = useState(r), [asked, setAsked] = useState(''), wrong = routineProblem(f), same = (['wake', 'midday', 'evening', 'bed'] as const).every((k) => f[k] === r[k]);
  const ring = async (on: boolean) => { if (on) { if (typeof Notification === 'undefined') return setAsked('Reminders are not available in this window.'); const p = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission; if (p !== 'granted') return setAsked('Notifications are blocked for this site. Allow them in your browser settings first.'); } setAsked(''); save({ routine: { ...r, ring: on } }); };
  return <><form className="inline hours" onSubmit={(e) => { e.preventDefault(); if (!wrong) save({ routine: { ...r, wake: f.wake, midday: f.midday, evening: f.evening, bed: f.bed } }); }}>{([['wake', 'Wake up'], ['midday', 'Midday check-in'], ['evening', 'Evening review'], ['bed', 'Bed']] as const).map(([k, name]) => <label key={k} className="field">{name}<input type="time" value={f[k]} onChange={(e) => { if (e.target.value) setF({ ...f, [k]: e.target.value }); }} /></label>)}<Button type="submit" disabled={same || !!wrong}>Save times</Button></form>{wrong && <p className="err">{wrong}</p>}
    <Switch label="Ring for check-ins, fixed items and timed tasks" note="Only while Astra is open. The message never shows what you wrote" checked={r.ring} onChange={(v) => void ring(v)} />{asked && <p className="err" role="status">{asked}</p>}
    <Switch label="Show astrology on Today" note="Off keeps the day planner, records and chat. Kundli and Sky stay in the menu" checked={prefs.sky} onChange={(sky) => save({ sky })} /></>;
}
