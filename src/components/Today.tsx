'use client';
import Link from 'next/link';
import { Scene } from '@/components/Scene';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Body } from '@/components/Body';
import { DayFlow, useDay } from '@/components/Day';
import { DayDial } from '@/components/DayDial';
import { WaterLog } from '@/components/LogPanel';
import { Button, Choice, KindTag, Plate } from '@/components/ui';
import { addDays, offsetAt } from '@/engine/time';
import type { Graha } from '@/engine/types';
import type { Area, Transit } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { SIGNS, degrees, hours, level, ordinal, tone } from '@/lib/astro';
import { waiting } from '@/lib/ask';
import { inbox, wanted } from '@/lib/life';
import { Items } from '@/components/Inbox';
import { alive } from '@/lib/records';
import { own } from '@/i18n/core';

const AREAS: [Area, string][] = [['Career', 'Career'], ['Money', 'Money'], ['Love', 'Relationships']];
export const AREA_NAME: Record<Area, string> = { Career: 'Career', Money: 'Money', Love: 'Relationships', Health: 'Health' };
/** The lowest shown area, named only when tradition does not read it as supportive. */
const weak = (a: Record<Area, number>) => { const [k] = [...AREAS].sort((x, y) => a[x[0]] - a[y[0]])[0], top = Math.max(...AREAS.map(([x]) => a[x])); return level(a[k]) < 3 && a[k] < top ? k : null; };
/** The honest test keeps some readings back until the day is rated. Opening one early is allowed, and recorded. */
export function Held({ day }: { day: string }) {
  const { put } = useApp();
  return <Plate title="Today’s reading is held back" kind="record"><p>You asked for an honest test, and today is one of its hidden days. Rate the day in your journal and the reading appears.</p><div className="row"><Link className="btn btn-solid" href="/journal">Rate the day</Link><Button onClick={() => put('seen', {}, { id: `seen-${day}`, day, quiet: true })}>Show it anyway</Button></div><p className="muted small">If you open it now, today will not count in the test.</p></Plate>;
}
const RANK = ['main dasha lord', 'sub-period lord', 'current sub-sub-period lord'];
/** Which planets to show first: the lords of the running periods, then planets close to a birth planet. A fixed rule, not a judgement by the AI. */
export function chosen(list: Transit[]) {
  const close = (t: Transit) => t.touches.find((x) => x.startsWith('close to'));
  return list.map((t) => ({ t, close: close(t), w: (t.role ? 6 - 2 * RANK.indexOf(t.role) : 0) + (close(t) ? 3 : 0) + (t.id === 'Moon' ? 1 : 0) })).sort((a, b) => b.w - a.w).slice(0, 4);
}
function Planets({ day }: { day: string }) {
  const { engine, natal, now, today, reading, home } = useApp(), ms = day === today ? now : reading(day).ms, phase = engine.panchang(ms, home, false).phase;
  return <section className="guide" aria-labelledby="h-planets"><header><h2 id="h-planets">Key planets {day === today ? 'today' : 'that day'}</h2><KindTag kind="tradition" /><Link href="/sky">See the sky</Link></header>
    <ul className="planet-cards scroll">{chosen(engine.transits(natal, ms)).map(({ t, close }) => <li key={t.id}><Link href={`/planets/${t.id.toLowerCase()}`}><b>{t.id}</b><small>{t.role ? t.role[0].toUpperCase() + t.role.slice(1) : close ? `Close to your birth ${close.split('birth ')[1].split(',')[0]}` : 'Sets the mood of the day'}</small><span>{t.why.split('. ')[0].replace(/^.*tradition says it /, 'It ').replace(/\.$/, '')}.</span><i><Body id={t.id as Graha} size={150} phase={phase} /></i></Link></li>)}</ul></section>;
}
/** Three marks for three words. It is not a percentage, because the score is not one. */
function Ring({ score }: { score: number }) {
  const n = level(score);
  return <svg viewBox="-32 -32 64 64" width="72" height="72" aria-hidden="true" className={`ring-${n}`}>{[0, 1, 2].map((i) => <path key={i} d="M-24.3,-10.300 A26.400,26.400 0 0 1 0,-26.400 A26.400,26.400 0 0 1 17,-20.200" transform={`rotate(${i * 120 + 12})`} className={i < n ? 'arc on' : 'arc'} />)}<path d={['', 'M-7-3 0 5 7-3', 'M-8 0H8', 'M-7 4 0-4 7 4'][n]} className="arc-mark" /></svg>;
}
function Week() {
  const { today, date, reading, hidden } = useApp(), [day, setDay] = useState(today), [area, setArea] = useState<Area | null>(null), first = addDays(day, -((new Date(day).getUTCDay() + 6) % 7)), held = hidden(day), r = held ? null : reading(day), is = day === today, full = date(day, { weekday: 'long', day: 'numeric', month: 'long' });
  return <><div className="today-grid"><div>
    <section className="plate week-card" aria-labelledby="h-week"><header><h2 id="h-week">{is ? `Today, ${date(day, { day: 'numeric', month: 'long' })}` : full}</h2><div className="plate-action">{!is && <Button look="quiet" onClick={() => setDay(today)}>Today</Button>}<button type="button" className="step" aria-label="Week before" onClick={() => setDay(addDays(day, -7))}><Arrow /></button><button type="button" className="step next" aria-label="Week after" onClick={() => setDay(addDays(day, 7))}><Arrow /></button></div></header>
      <ol className="days">{Array.from({ length: 7 }, (_, i) => addDays(first, i)).map((d) => { const h = hidden(d), w = h ? 'held back' : tone(reading(d).score); return <li key={d}><button type="button" aria-pressed={d === day} aria-current={d === today ? 'date' : undefined} onClick={() => setDay(d)}><span>{date(d, { weekday: 'short' })}</span><b>{+d.slice(8)}</b><span className="sr"> {date(d, { month: 'long' })}, {w.toLowerCase()}</span><i data-n={h ? 0 : level(reading(d).score)} /></button></li>; })}</ol>
      {r ? <><p className="verdict">Tradition reads {is ? 'today' : date(day, { weekday: 'long' })} as <b>{tone(r.score).toLowerCase()}</b>. {AREA_NAME[r.focus]} {r.focus === 'Love' ? 'look' : 'looks'} strongest.{weak(r.areas) && ` ${AREA_NAME[weak(r.areas)!]} ${weak(r.areas) === 'Love' ? 'ask' : 'asks'} for more patience.`}</p>
        <div className="rings" role="group" aria-label="Areas">{AREAS.map(([k, name]) => <button key={k} type="button" aria-expanded={area === k} onClick={() => setArea(area === k ? null : k)}><Ring score={r.areas[k]} /><b>{name}</b><span>{tone(r.areas[k])}</span></button>)}</div>
        {area && <div className="area-why"><p>{AREA_NAME[area]} starts from the day as a whole, which is {tone(r.score).toLowerCase()}. Then:</p><ul className="lines">{r.areaWhy[area].map((w) => <li key={w.label}>{w.label}. <span className="muted">{w.pts > 0 ? 'Supports' : w.pts < 0 ? 'Strains' : 'No effect'}{w.pts ? `, weight ${Math.abs(w.pts)}` : ''}</span></li>)}</ul></div>}
        <p className="basis"><KindTag kind="tradition" />{is ? <Link href="/insights">See the {r.factors.length} reasons</Link> : <span className="muted small">Read for local noon</span>}</p></>
        : is ? null : <p className="verdict muted">This day is held back for your honest test. Its reading appears after you rate it.</p>}
    </section>
    {held && is && <Held day={today} />}</div>
      <Plate title="Times today" className="times"><DayDial /></Plate></div>
    {r && <><Planets day={day} /><div className="grid two">
      <Plate title="Do" kind="tradition"><ul className="lines">{r.doing.map((t) => <li key={t}>{t}</li>)}</ul></Plate>
      <Plate title="Avoid" kind="tradition"><ul className="lines">{r.avoid.map((t) => <li key={t}>{t}</li>)}</ul></Plate></div></>}
  </>;
}
const Arrow = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="icon"><path d="M15 5l-7 7 7 7" /></svg>;
export function TodayPage() {
  const { today, now, profile, date, reading, hidden, home, prefs, book } = useApp(), { part, d } = useDay(), [late, setLate] = useState(false), intent = alive(book, 'intent').find((x) => x.day === d)?.data.text, r = hidden(today) ? null : reading(today), h = new Date(now + offsetAt(now, home.zone)).getUTCHours();
  return (
    <div className="page today">
      {(h < 9 || h >= 17) && <Scene name={h < 5 || h >= 20 ? 'night' : h < 9 ? 'dawn' : 'evening'} size="band" />}
      <h1>Good {h < 4 ? 'evening' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}.</h1><p className="muted">{date(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, {own(home.name)}</p>
      {intent && <p className="intent">{intent}</p>}
      <DayFlow key={`day-${d}`} />
      {!prefs.hide.includes('look') && (() => { const l = wanted(book, inbox(book, today)); return l.length > 0 && <Plate title="Needs a look" kind="record" action={<Link href="/inbox">See all {l.length}</Link>}><Items list={l.slice(0, 3)} /></Plate>; })()}
      {prefs.sky && (part === 'night' && !late ? <div className="row"><Button onClick={() => setLate(true)}>Show the astrology reading</Button><span className="muted small">Kept closed near bedtime</span></div> : <Week key={`week-${today}`} />)}
      <div className="grid two loose">
        <div>{!prefs.hide.includes('water') && <Plate title="Water" kind="record" action={<Link href="/log">Log more</Link>}><WaterLog compact /></Plate>}{!prefs.hide.includes('body') && <Plate title="Your body and mood" kind="record" action={<Link href="/log">Log</Link>}><Records /></Plate>}{r?.practice && prefs.sky && <Plate title="Traditional practice" kind="tradition"><p>{r.practice}</p></Plate>}</div>
        {prefs.sky && !prefs.hide.includes('sky') && prefs.detail !== 'simple' && <Plate title="Your sky now" kind="astronomy"><SkyTabs /></Plate>}
      </div>
      <AskBox />
    </div>
  );
}
function SkyTabs() {
  const { engine, natal, now, home, clock, date } = useApp(), [tab, setTab] = useState<'transits' | 'dasha' | 'panchang'>('transits'), per = engine.periodNow(natal, now), p = engine.panchang(now, home), noAsc = natal.asc === null;
  const till = (ms: number) => `until ${clock(ms)}${date(ms) === date(now) ? '' : `, ${date(ms, { day: 'numeric', month: 'short' })}`}`;
  return (
    <>
      <Choice hideLabel label="What to show" value={tab} onChange={setTab} options={[{ value: 'transits', text: 'Transits' }, { value: 'dasha', text: 'Dasha' }, { value: 'panchang', text: 'Panchang' }]} />
      {tab === 'transits' && <table className="mini"><caption className="sr">Planets now</caption><tbody>{engine.transits(natal, now).map((t) => <tr key={t.id}><th scope="row">{t.id}</th><td>{degrees(t.lon)} {SIGNS[t.sign]}</td><td>{ordinal(t.house)}{noAsc ? ' from Moon' : ' house'}</td></tr>)}</tbody></table>}
      {tab === 'dasha' && <dl className="facts"><div><dt>Main period</dt><dd>{per.md.lord}, until {date(per.md.end)}</dd></div><div><dt>Sub-period</dt><dd>{per.ad.lord}, until {date(per.ad.end)}</dd></div><div><dt>Sub-sub-period</dt><dd>{per.pd.lord}, until {date(per.pd.end)}</dd></div><div><dt>System</dt><dd>Vimshottari, year of {engine.settings.dashaYear} days</dd></div></dl>}
      {tab === 'panchang' && <dl className="facts">{([['Tithi', p.tithi], ['Nakshatra', p.nakshatra], ['Yoga', p.yoga], ['Karana', p.karana]] as const).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x.name}, {till(x.until)}</dd></div>)}<div><dt>Day lord</dt><dd>{p.dayLord}</dd></div></dl>}
      <p className="muted small">Sidereal, {AYANAMSA[engine.settings.ayanamsa]} ayanamsa. {engine.eph.label}, calculated for {clock(now)}.</p>
    </>
  );
}
export const AYANAMSA = { lahiri: 'Lahiri', raman: 'Raman', krishnamurti: 'Krishnamurti' };
function Records() {
  const { day, today } = useApp(), d = day(today), items: [string, string | null][] = [['Sleep', d.sleep === null ? null : hours(d.sleep)], ['Food', d.meals === null ? null : `${d.meals.length} noted`], ['Movement', d.move === null ? null : `${d.move} min`], ['Mood', d.mood === null ? null : `${d.mood} of 5`]];
  return <dl className="tiny">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'none'}>{v ?? 'Not logged'}</dd></div>)}</dl>;
}
function AskBox() {
  const go = useRouter(), [q, setQ] = useState('');
  return <form className="askbox" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { waiting.question = q.trim(); go.push('/ask'); } }}><label htmlFor="ask-home">What would you like guidance on?</label><div><input id="ask-home" value={q} maxLength={1500} onChange={(e) => setQ(e.target.value)} placeholder="Is today good for an important meeting?" /><Button type="submit" look="solid" disabled={!q.trim()}>Ask</Button></div></form>;
}
