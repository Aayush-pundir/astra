'use client';
import { useState } from 'react';
import { WaterDrop } from '@/components/WaterDrop';
import { Button, Choice, KindTag, Plate } from '@/components/ui';
import { addDays } from '@/engine/time';
import { useApp } from '@/lib/app';
import { hours } from '@/lib/astro';
import { alive } from '@/lib/records';
import { own } from '@/i18n/core';

const MEALS = ['Home-cooked', 'Fruit', 'Vegetables', 'Protein', 'Outside food', 'Fried or packaged', 'Sweet', 'Tea or coffee'];
const FEEL = [['mood', 'Mood', 'low', 'high'], ['energy', 'Energy', 'drained', 'full'], ['stress', 'Stress', 'calm', 'very high'], ['focus', 'Focus', 'scattered', 'sharp']] as const;
const five = (lo: string, hi: string) => [1, 2, 3, 4, 5].map((n) => ({ value: n, text: String(n), hint: n === 1 ? lo : n === 5 ? hi : undefined }));
/** Digits typed on Hindi or Arabic keyboards count too. */
const num = (s: string) => Number(s.trim().replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)));

export function WaterLog({ compact, on }: { compact?: boolean; on?: string }) {
  const { book, today, day, put, remove, clock } = useApp(), d = on ?? today, { water } = day(d), target = alive(book, 'target')[0]?.data.amount ?? null, [own, setOwn] = useState(''), [goal, setGoal] = useState('');
  const n = num(own), g = num(goal), bad = own !== '' && !(Number.isInteger(n) && n > 0 && n <= 3000), badGoal = goal !== '' && !(Number.isInteger(g) && g >= 250 && g <= 8000), drank = alive(book, 'water').filter((r) => r.day === d), add = (ml: number) => put('water', { ml }, { day: d });
  return (
    <div className="water">
      <WaterDrop ml={water} target={target} size={compact ? 108 : 150} />
      <div>
        <p className="big" role="status">{water === null ? 'Not logged' : `${water.toLocaleString('en-IN')} ml`}</p>
        <p className="muted">{target ? `Your target is ${target.toLocaleString('en-IN')} ml` : 'No target set. You choose one.'}</p>
        <div className="row">{[150, 250, 500].map((ml) => <Button key={ml} look="solid" onClick={() => add(ml)}>+{ml} ml</Button>)}</div>
        {!compact && <>
          <form className="inline" onSubmit={(e) => { e.preventDefault(); if (own && !bad) { add(n); setOwn(''); } }}><label htmlFor="own-ml">Other amount, ml</label><input id="own-ml" inputMode="numeric" value={own} aria-invalid={bad} aria-describedby={bad ? 'own-err' : undefined} onChange={(e) => setOwn(e.target.value)} /><Button type="submit" disabled={!own || bad}>Add</Button>{bad && <p id="own-err" className="err">Enter a whole number from 1 to 3,000 ml.</p>}</form>
          <form className="inline" onSubmit={(e) => { e.preventDefault(); if (goal && !badGoal) { put('target', { what: 'water', amount: g }, { id: 'target-water', day: null }); setGoal(''); } }}><label htmlFor="goal-ml">Daily target, ml</label><input id="goal-ml" inputMode="numeric" value={goal} aria-invalid={badGoal} aria-describedby={badGoal ? 'goal-err' : undefined} onChange={(e) => setGoal(e.target.value)} /><Button type="submit" disabled={!goal || badGoal}>Set</Button>{badGoal && <p id="goal-err" className="err">Enter a whole number from 250 to 8,000 ml.</p>}</form>
          {water === null ? <Button look="quiet" onClick={() => add(0)}>I drank none so far</Button> : <details><summary>{drank.length} {drank.length === 1 ? 'entry' : 'entries'}</summary><ul className="entries">{drank.map((r) => <li key={r.id}><span>{r.data.ml} ml, {clock(r.at)}</span><Button look="quiet" aria-label={`Remove ${r.data.ml} ml, ${clock(r.at)}`} onClick={() => remove([r.id])}>Remove</Button></li>)}</ul></details>}
        </>}
      </div>
    </div>
  );
}

export function LogPage() {
  const { today, date } = useApp(), [back, setBack] = useState(0), d = addDays(today, -back);
  return <div className="page"><h1>Log your day</h1><p className="lead">What you record here is never changed by your chart. Anything you skip stays “not logged”.</p>
    <div className="controls"><label className="field">Day<select value={back} onChange={(e) => setBack(+e.target.value)}>{Array.from({ length: 7 }, (_, i) => <option key={i} value={i}>{i === 0 ? 'Today' : i === 1 ? 'Yesterday' : date(addDays(today, -i), { weekday: 'long', day: 'numeric', month: 'short' })}</option>)}</select></label></div>
    <Day key={d} d={d} /></div>;
}
function Day({ d }: { d: string }) {
  const { book, day, put, remove } = useApp(), s = day(d), [bed, setBed] = useState('23:00'), [wake, setWake] = useState('06:30'), [habit, setHabit] = useState(''), habits = alive(book, 'habit').filter((h) => !h.data.archived);
  const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, slept = bed && wake ? (mins(wake) - mins(bed) + 1440) % 1440 : 0, tooLong = slept > 1200;
  const meal = (m: string) => { const was = s.meals ?? [], next = was.includes(m) ? was.filter((x) => x !== m) : [...was, m]; if (next.length) put('meal', { tags: next }, { id: `meal-${d}`, day: d }); else remove([`meal-${d}`]); };
  return (
    <>
      <div className="grid two">
        <Plate title="Water" kind="record"><WaterLog on={d} /></Plate>
        <Plate title="Food" kind="record">
          <p className="big">{s.meals === null ? 'Not logged' : s.meals.length ? s.meals.join(', ') : 'Nothing eaten'}</p>
          <div className="chips" role="group" aria-label="What you ate">{MEALS.map((m) => <button key={m} type="button" aria-pressed={!!s.meals?.includes(m)} onClick={() => meal(m)}>{m}</button>)}</div>
          {s.meals === null && <Button look="quiet" onClick={() => put('meal', { tags: [] }, { id: `meal-${d}`, day: d })}>I ate nothing</Button>}
          <p className="muted">No calorie counting. Record what it was, not a number.</p>
        </Plate>
        <Plate title="Sleep" kind="record">
          <p className="big">{s.sleep === null ? 'Not logged' : hours(s.sleep)}</p>
          <div className="row"><label className="field">To bed<input type="time" value={bed} onChange={(e) => setBed(e.target.value)} /></label><label className="field">Awake<input type="time" value={wake} onChange={(e) => setWake(e.target.value)} /></label></div>
          <div className="row"><Button look="solid" disabled={!slept || tooLong} onClick={() => put('sleep', { minutes: slept, quality: s.quality }, { id: `sleep-${d}`, day: d })}>{!slept ? 'Choose two different times' : tooLong ? 'Longer than 20 hours' : `Save ${hours(slept)}`}</Button></div>
          {s.sleep !== null && <div className="after"><Choice label="How was it?" options={five('poor', 'very good')} value={s.quality} onChange={(quality) => put('sleep', { minutes: s.sleep!, quality }, { id: `sleep-${d}`, day: d })} /></div>}
          <p className="ref"><KindTag kind="guidance" />Adults 18 to 60 generally need 7 hours or more, regularly. Source: AASM and SRS, 2015.</p>
        </Plate>
        <Plate title="Movement" kind="record">
          <p className="big">{s.move === null ? 'Not logged' : `${s.move} minutes`}</p>
          <div className="row">{[10, 20, 30].map((m) => <Button key={m} look="solid" onClick={() => put('move', { minutes: m }, { day: d })}>+{m} min</Button>)}{s.move === null && <Button look="quiet" onClick={() => put('move', { minutes: 0 }, { day: d })}>Rest day</Button>}</div>
          <p className="ref"><KindTag kind="guidance" />At least 150 minutes of moderate activity a week. Source: WHO, 2020.</p>
        </Plate>
      </div>
      <Plate title="How you feel" kind="record"><div className="feel">{FEEL.map(([k, label, lo, hi]) => <div key={k}><Choice label={label} options={five(lo, hi)} value={s[k]} onChange={(value) => put('feel', { key: k, value }, { id: `feel-${k}-${d}`, day: d })} /><small>{s[k] === null ? 'Not logged. ' : ''}1 is {lo}, 5 is {hi}</small></div>)}</div></Plate>
      <Plate title="Habits" kind="record">
        {habits.length ? <ul className="habits">{habits.map((h) => { const id = `done-${h.id}-${d}`, on = s.done.includes(h.id); return <li key={h.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => (on ? remove([id]) : put('done', { habit: h.id }, { id, day: d }))}><i aria-hidden="true" />{own(h.data.name)}</button><Button look="quiet" aria-label={`Stop tracking ${own(h.data.name)}`} onClick={() => put('habit', { ...h.data, archived: true }, { id: h.id, day: null })}>Stop</Button></li>; })}</ul> : <p>No habits yet. Start with one small thing.</p>}
        <form className="inline" onSubmit={(e) => { e.preventDefault(); if (habit.trim()) { put('habit', { name: habit.trim(), archived: false }, { day: null }); setHabit(''); } }}><label htmlFor="habit">New habit</label><input id="habit" value={habit} maxLength={60} onChange={(e) => setHabit(e.target.value)} placeholder="Ten-minute walk" /><Button type="submit" disabled={!habit.trim()}>Add</Button></form>
        <p className="muted">Missing one day matters little. There are no streaks to lose.</p>
      </Plate>
    </>
  );
}
