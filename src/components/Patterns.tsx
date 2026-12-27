'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Button, Plate, StateNote } from '@/components/ui';
import { addDays } from '@/engine/time';
import { DAY } from '@/engine/types';
import type { Natal } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { hours } from '@/lib/astro';
import { PLAN, eligible, judge, links, random, type Verdict } from '@/lib/evaluate';
import { sumDay, type Book } from '@/lib/records';
type Num = 'water' | 'sleep' | 'move' | 'mood' | 'energy' | 'stress' | 'focus';
const NAME: Record<Num, string> = { water: 'Water', sleep: 'Sleep', move: 'Movement', mood: 'Mood', energy: 'Energy', stress: 'Stress', focus: 'Focus' }, PAIRS: [Num, Num][] = [['sleep', 'mood'], ['sleep', 'energy'], ['sleep', 'focus'], ['move', 'mood'], ['move', 'energy'], ['water', 'energy'], ['stress', 'mood'], ['stress', 'focus']];
const show = (k: Num, v: number) => (k === 'sleep' ? hours(Math.round(v)) : k === 'water' ? `${Math.round(v).toLocaleString('en-IN')} ml` : k === 'move' ? `${Math.round(v)} min` : `${v.toFixed(1)} of 5`);
function look(book: Book, today: string) { const days = Array.from({ length: 90 }, (_, i) => addDays(today, i - 89)), sums = days.map((d) => sumDay(book, d)); return { days, sums, rel: links(Object.fromEntries((Object.keys(NAME) as Num[]).map((k) => [k, sums.map((s) => s[k])])), PAIRS) }; }
export function PatternsPage() {
  const { book, today, date, dayStart, engine, home, prefs, profile } = useApp(), [run, setRun] = useState<Verdict | null>(null), [pct, setPct] = useState<number | null>(null);
  const { days, sums, rel } = useMemo(() => look(book, today), [book, today]), e = eligible(book, dayStart);
  const night = days.slice(-14).map((d, i) => ({ d, v: sums[76 + i].sleep })), known = night.filter((x) => x.v !== null), avg = known.length ? Math.round(known.reduce((a, b) => a + b.v!, 0) / known.length) : null, week = sums.slice(-7);
  async function test() {
    const ds = e.pairs.map((p) => p.day), r = random(20261227), rows: number[][] = []; setPct(0);
    for (let k = 0; k < PLAN.randomCharts; k++) { const b = new Date(Date.parse(profile.date) + (r() - 0.5) * 30 * 365.25 * DAY).toISOString().slice(0, 10), mm = Math.floor(r() * 1440); let n: Natal; try { n = engine.natal({ name: '', date: b, time: `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`, certainty: 'exact', place: profile.place, fold: 0 }); } catch { k--; continue; } rows.push(ds.map((d) => engine.reading(n, d, home).score)); if (k % 2) { setPct(k / PLAN.randomCharts); await new Promise((ok) => setTimeout(ok)); } }
    setRun(judge(e.pairs, () => rows)); setPct(null);
  }
  return (
    <div className="page"><h1>Patterns</h1>
      <Plate title="Does the reading match your days?" kind="record">
        <div className="count"><p className="big">{e.pairs.length} of {PLAN.minimum}</p><p>days that count so far. No result is shown before {PLAN.minimum}, because an early pattern is easily chance.</p></div>
        {!prefs.hideDays && !run && <p>To start, turn on held-back readings in <Link href="/settings">settings</Link>. A day counts only if you rated it without seeing its reading.</p>}
        <ul className="lines"><li>Each reading is locked before its day begins, up to 14 days ahead, and is never changed.</li><li>Your chart has to beat {PLAN.randomCharts} random charts, or the answer is “no relationship found”.</li>{e.rated > e.pairs.length && <li>{e.rated} days rated. {e.seen} did not count because the reading was visible, and {e.unlocked} because no reading was locked in time.</li>}</ul>
        {e.pairs.length >= PLAN.minimum && !run && <div className="row"><Button look="solid" disabled={pct !== null} onClick={() => void test()}>{pct === null ? 'Show the result' : `Comparing with random charts, ${Math.round(pct * 100)}%`}</Button></div>}
        {run?.state === 'done' && <div className="state" role="status"><div><b>{run.found ? 'A relationship was found in your data' : 'No relationship found'}</b><p>Over {run.n} days, rank correlation {run.rho.toFixed(2)} (0 is none, 1 is perfect). Chance alone would do this well in {run.p < 0.001 ? 'fewer than 1 in 1,000' : `${Math.round(run.p * 1000)} of 1,000`} tries. Your chart did better than {Math.round(run.beats * 100)}% of random charts.</p><p>{run.found ? 'One person’s data is not proof that astrology works, and looking again and again makes chance finds likelier.' : 'On your own days, the reading did no better than chance. It may still be useful to you as a way to reflect.'}</p></div></div>}
      </Plate>
      <Plate title="This week" kind="record"><ul className="tiles">{(Object.keys(NAME) as Num[]).map((k) => { const v = week.map((s) => s[k]).filter((x): x is number => x !== null); return <li key={k}><h3>{NAME[k]}</h3><p className="big">{v.length ? show(k, v.reduce((a, b) => a + b, 0) / v.length) : 'Not logged'}</p><small className="muted">{v.length ? `average of ${v.length} logged ${v.length === 1 ? 'day' : 'days'}` : 'no days'}</small></li>; })}</ul></Plate>
      <Plate title="Sleep, last 14 days" kind="record">
        {avg === null ? <StateNote state="empty" title="No sleep logged in the last 14 days"><Link href="/log">Log last night</Link></StateNote> : <figure className="sleep"><div role="img" aria-label={`${known.length} of 14 nights logged, average ${hours(avg)}.`}>{night.map(({ d, v }) => <i key={d} className={v === null ? 'gap' : ''} style={v === null ? undefined : { height: `${Math.min(100, v / 7.2)}%` }}>{v !== null && <span>{(v / 60).toFixed(1).replace('.0', '')}</span>}</i>)}</div><figcaption>Average {hours(avg)} over {known.length} logged {known.length === 1 ? 'night' : 'nights'}, {date(night[0].d, { day: 'numeric', month: 'short' })} to today. {14 - known.length} not logged, left out of the average.</figcaption></figure>}
      </Plate>
      <Plate title="Links between habits" kind="record">{rel.tested.length ? <ul className="lines">{rel.tested.map((l) => <li key={l.a + l.b}><b>{NAME[l.a as Num]} and {NAME[l.b as Num].toLowerCase()}</b>: {l.holds ? `move ${l.rho > 0 ? 'together' : 'in opposite directions'} (${l.rho.toFixed(2)})` : 'no clear link'}, over {l.n} days.</li>)}</ul> : <StateNote state="empty" title="Needs at least 14 days with both entries">Nothing is guessed before then.</StateNote>}<p className="muted">A link is not a cause. Only days with both entries are used, and the bar is raised because several pairs are tested at once.</p></Plate>
    </div>);
}
