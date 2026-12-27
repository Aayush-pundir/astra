'use client';
import Link from 'next/link';
import { Scene } from '@/components/Scene';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Body } from '@/components/Body';
import { DayFlow, useDay } from '@/components/Day';
import { DayDial } from '@/components/DayDial';
import { Language } from '@/components/Language';
import { WaterLog } from '@/components/LogPanel';
import { Button, Choice, KindTag, Plate } from '@/components/ui';
import { addDays, offsetAt } from '@/engine/time';
import type { Graha } from '@/engine/types';
import type { Area, Transit } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { SIGNS, degrees, hours, level, ordinal, tone } from '@/lib/astro';
import { waiting } from '@/lib/ask';
import { running, tasksOn } from '@/lib/day';
import { inbox, wanted } from '@/lib/life';
import { Items } from '@/components/Inbox';
import { alive } from '@/lib/records';
import { own, tr } from '@/i18n/core';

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
  const { today, date, reading, hidden } = useApp(), go = useRouter(), [day, setDay] = useState(today), [area, setArea] = useState<Area | null>(null), first = addDays(day, -((new Date(day).getUTCDay() + 6) % 7)), held = hidden(day), r = held ? null : reading(day), is = day === today, full = date(day, { weekday: 'long', day: 'numeric', month: 'long' });
  const next = addDays(today, 1), arrow = (n: number, name: string) => <button type="button" className={n > 0 ? 'step next' : 'step'} aria-label={name} onClick={() => setDay(addDays(day, n))}><Arrow /></button>;
  return <><div className="today-grid"><div>
    <section className="plate week-card" aria-labelledby="h-week"><header><h2 id="h-week">{is ? `Today, ${date(day, { day: 'numeric', month: 'long' })}` : full}</h2><div className="plate-action">{!is && <Button look="quiet" onClick={() => setDay(today)}>Today</Button>}{arrow(-7, 'Week before')}{arrow(7, 'Week after')}</div></header>
      {r ? <><p className="verdict">Tradition reads {is ? 'today' : date(day, { weekday: 'long' })} as <b>{tone(r.score).toLowerCase()}</b>. {AREA_NAME[r.focus]} {r.focus === 'Love' ? 'look' : 'looks'} strongest.{weak(r.areas) && ` ${AREA_NAME[weak(r.areas)!]} ${weak(r.areas) === 'Love' ? 'ask' : 'asks'} for more patience.`}</p>
        <div className="rings" role="group" aria-label="Areas">{AREAS.map(([k, name]) => <button key={k} type="button" aria-expanded={area === k} onClick={() => setArea(area === k ? null : k)}><Ring score={r.areas[k]} /><b>{name}</b><span>{tone(r.areas[k])}</span></button>)}</div>
        {area && <div className="area-why"><p>{AREA_NAME[area]} starts from the day as a whole, which is {tone(r.score).toLowerCase()}. Then:</p><ul className="lines">{r.areaWhy[area].map((w) => <li key={w.label}>{w.label}. <span className="muted">{w.pts > 0 ? 'Supports' : w.pts < 0 ? 'Strains' : 'No effect'}{w.pts ? `, weight ${Math.abs(w.pts)}` : ''}</span></li>)}</ul>{is && <Button onClick={() => { waiting.question = tr(ASK[area]); go.push('/ask'); }}>Ask about this</Button>}</div>}
        <p className="basis"><KindTag kind="tradition" />{is ? <Link href="/insights">See the {r.factors.length} reasons</Link> : <span className="muted small">Read for local noon</span>}<Link href="/proof">Does it work?</Link></p></>
        : is ? null : <p className="verdict muted">This day is held back for your honest test. Its reading appears after you rate it.</p>}
      {is && (hidden(next) ? <p className="muted">Tomorrow is held back for your honest test.</p> : <p>Tradition reads tomorrow as <b>{tone(reading(next).score).toLowerCase()}</b>.</p>)}
      <ol className="days">{Array.from({ length: 7 }, (_, i) => addDays(first, i)).map((d) => { const h = hidden(d), w = h ? 'held back' : tone(reading(d).score); return <li key={d}><button type="button" aria-pressed={d === day} aria-current={d === today ? 'date' : undefined} onClick={() => setDay(d)}><span>{date(d, { weekday: 'short' })}</span><b>{+d.slice(8)}</b><span className="sr"> {date(d, { month: 'long' })}, {w.toLowerCase()}</span><i data-n={h ? 0 : level(reading(d).score)} /></button></li>; })}</ol>
    </section>
    {held && is && <Held day={today} />}
    </div><KeyTimes /><PeriodCard /></div>
    {r && <><Planets day={day} /><div className="grid two">
      <Plate title="Do" kind="tradition"><ul className="lines">{r.doing.map((t) => <li key={t}>{t}</li>)}</ul></Plate>
      <Plate title="Avoid" kind="tradition"><ul className="lines">{r.avoid.map((t) => <li key={t}>{t}</li>)}</ul></Plate></div></>}
  </>;
}
const ASK: Record<Area, string> = { Career: 'How is today for my career?', Money: 'How is today for money?', Love: 'How is today for my relationships?', Health: 'How is today for my health routine?' };
/** The few times people look for each morning. The dial under them shows the same times on the whole day. */
function KeyTimes() {
  const { engine, home, today, now, clock } = useApp(), t = engine.dayTimes(today, home), hora = t?.horas.find((x) => x.start <= now && now < x.end);
  return <Plate title="Key times today (Panchang)" className="times key-times" kind="tradition">
    {t ? <><dl><div><dt>Sunrise</dt><dd>{clock(t.rise)}</dd></div><div><dt>Sunset</dt><dd>{clock(t.set)}</dd></div><div><dt><i className="key good" />Midday window (Abhijit)</dt><dd>{clock(t.abhijit[0])} to {clock(t.abhijit[1])}</dd></div><div><dt><i className="key care" />Rahu Kaal</dt><dd>{clock(t.rahu[0])} to {clock(t.rahu[1])}</dd></div>{hora && <div><dt>Planet hour now (Hora)</dt><dd>{hora.lord}, until {clock(hora.end)}</dd></div>}</dl><p className="muted small">Sunrise and sunset are astronomy. The rest is custom: tradition begins new work in Abhijit and not in Rahu Kaal.</p><p className="basis"><Link href="/muhurta">Pick a time (Muhurat)</Link></p></> : <p>The Sun does not rise and set here today.</p>}<DayDial /></Plate>;
}
function PeriodCard() {
  const { engine, natal, now, date } = useApp(), { md, ad } = engine.periodNow(natal, now), done = Math.min(100, Math.max(0, ((now - ad.start) / (ad.end - ad.start)) * 100));
  return <Plate title="Period running now" className="period" kind="tradition" action={<Link href="/timing">See timing</Link>}><dl className="facts"><div><dt>Main period (Mahadasha)</dt><dd>{md.lord}, until {date(md.end)}</dd></div><div><dt>Sub-period (Antardasha)</dt><dd>{ad.lord}, until {date(ad.end)}</dd></div></dl><div className="bar" aria-hidden="true"><i style={{ width: `${done}%` }} /></div>{natal.birth.certainty !== 'exact' && <p className="muted small">Your birth time is not exact, so these dates are approximate.</p>}</Plate>;
}
const Arrow = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="icon"><path d="M15 5l-7 7 7 7" /></svg>;
/** Tasks, check-ins and the record of the day. Folded until opened, and then it stays open. Near bedtime, or with astrology turned off, it is the page itself, so it starts open. */
function DayRecord() {
  const { prefs, put, book, now } = useApp(), { part, d } = useDay(), [mine, setMine] = useState<boolean | null>(null), kept = prefs.hide.includes('fold'), plain = !prefs.sky || part === 'night', open = mine ?? (kept || plain), tasks = tasksOn(book, d), done = tasks.filter((t) => t.data.state === 'done').length;
  const flip = () => { setMine(!open); if (!plain && kept === open) put('prefs', { ...prefs, hide: open ? prefs.hide.filter((x) => x !== 'fold') : [...prefs.hide, 'fold'] }, { id: 'prefs', day: null, quiet: true }); };
  return <details className="record" open={open}><summary onClick={(e) => { e.preventDefault(); flip(); }}><h2>Your day and tasks</h2><span className="muted">{running(book, now) ? 'Focus session running' : tasks.length ? `${done} of ${tasks.length} done` : 'Plan, check in, note water and mood'}</span></summary>
    <DayFlow key={`day-${d}`} />
    <div className="grid two loose">{!prefs.hide.includes('water') && <Plate title="Water" kind="record" action={<Link href="/log">Log more</Link>}><WaterLog compact /></Plate>}{!prefs.hide.includes('body') && <Plate title="Your body and mood" kind="record" action={<Link href="/log">Log</Link>}><Records /></Plate>}</div></details>;
}
export function TodayPage() {
  const { today, now, profile, date, reading, hidden, home, prefs, book } = useApp(), { part, d } = useDay(), [late, setLate] = useState(false), intent = alive(book, 'intent').find((x) => x.day === d)?.data.text, r = hidden(today) ? null : reading(today), h = new Date(now + offsetAt(now, home.zone)).getUTCHours(), practice = r?.practice && prefs.sky, sky = prefs.sky && !prefs.hide.includes('sky') && prefs.detail !== 'simple';
  return (
    <div className="page today">
      {(h < 9 || h >= 17) && <Scene name={h < 5 || h >= 20 ? 'night' : h < 9 ? 'dawn' : 'evening'} size="band" />}
      <div className="hello"><h1>Good {h < 4 ? 'evening' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}.</h1><Language /></div><p className="muted">{date(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, {own(home.name)}</p>
      {intent && <p className="intent">{intent}</p>}
      {prefs.sky && (part === 'night' && !late ? <div className="row"><Button onClick={() => setLate(true)}>Show the astrology reading</Button><span className="muted small">Kept closed near bedtime</span></div> : <Week key={`week-${today}`} />)}
      {!prefs.hide.includes('look') && (() => { const l = wanted(book, inbox(book, today)); return l.length > 0 && <Plate title="Needs a look" kind="record" action={<Link href="/inbox">See all {l.length}</Link>}><Items list={l.slice(0, 3)} /></Plate>; })()}
      <DayRecord />
      <p className="row"><Link className="btn btn-line" href="/log">Log water, food, sleep or mood</Link></p>
      {(practice || sky) && <div className="grid two loose">{practice && <Plate title="Traditional practice" kind="tradition"><p>{r.practice}</p></Plate>}{sky && <Plate title="Your sky now" kind="astronomy"><SkyTabs /></Plate>}</div>}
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
