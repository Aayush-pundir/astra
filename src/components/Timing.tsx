'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useChart } from '@/components/Astrologer';
import { useAll } from '@/components/Keep';
import { Scene } from '@/components/Scene';
import { Choice, Plate, StateNote } from '@/components/ui';
import { pair, role } from '@/engine/predict/laghu';
import { apart, vigour } from '@/engine/predict/phala';
import { changes, links, periodReasons, TOPICS, TOPIC_NAME } from '@/engine/predict/core';
import { chara } from '@/engine/predict/jaimini';
import { GOOD, HOUSES } from '@/engine/tables';
import { DAY, type Graha } from '@/engine/types';
import { houseFrom, nak, NAKS, sign, split, type Period } from '@/engine/vedic';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { ordinal, SIGNS } from '@/lib/astro';
import { at } from '@/engine/time';
const SLOW: Graha[] = ['Jupiter', 'Saturn', 'Rahu', 'Ketu'];
function Line({ name, p }: { name: string; p: Period }) { const { date } = useApp(); return <div><dt>{name}</dt><dd>{p.lord}, {date(p.start)} to {date(p.end)}</dd></div>; }
interface Move { ms: number; what: string; why: string; long: boolean; good: boolean | null }
function Moves({ list }: { list: Move[] }) { const { date } = useApp(); return <ul className="moves">{list.map((m) => <li key={m.ms + m.what}><b>{date(m.ms)}</b><span>{m.what}. {m.why}{m.good !== null && <small className="muted"> {m.good ? 'Counted as helpful from your Moon.' : 'Not counted as helpful from your Moon.'}</small>}</span></li>)}</ul>; }
/** Periods and transits in one place: what runs, what comes, and which of your own past events fell where. */
export function TimingPage() {
  const { engine, natal, now, date, home, sample } = useApp(), c = useChart(), life = useAll('life'), per = engine.periodNow(natal, now), fine = split(per.pd).find((p) => p.end > now) ?? split(per.pd)[8], subs = natal.dasha.flatMap((m) => m.subs.map((s) => ({ ...s, main: m.lord }))), cur = subs.findIndex((s) => s.end > now), [i, setI] = useState(cur), pick = subs[i] ?? subs[cur], [span, setSpan] = useState<'year' | 'five'>('year');
  const past = life.filter((r) => r.day).map((r) => ({ r, ms: at(r.day!, '12:00', home.zone) })), inside = past.filter((x) => x.ms >= pick.start && x.ms < pick.end), sg = natal.asc === null ? null : chara(c).find((s) => s.end > now && s.start <= now), sub = sg?.subs.find((s) => s.end > now);
  const moves = useMemo(() => {
    const to = now + (span === 'year' ? 365 : 1826) * DAY, base = natal.asc === null ? null : sign(natal.asc), moon = natal.planets.Moon.sign, list: Move[] = [];
    for (const x of engine.ingresses(now, to)) { const long = SLOW.includes(x.id); if (span === 'five' && !long) continue; const h = base === null ? null : houseFrom(x.to, base); list.push({ ms: x.ms, what: `${x.id} enters ${SIGNS[x.to]}`, why: h ? `Your ${ordinal(h)} house: ${HOUSES[h - 1]}.` : `Place ${houseFrom(x.to, moon)} from your Moon.`, long, good: houseFrom(x.to, moon) in GOOD[x.id] }); }
    for (const g of (span === 'year' ? ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] : ['Jupiter', 'Saturn']) as Graha[]) for (const s of changes((ms) => engine.positions(ms)[g].retro, now, to, (g === 'Mercury' ? 5 : 10) * DAY, 3600000).slice(1)) list.push({ ms: s.from, what: s.value ? `${g} turns retrograde` : `${g} turns direct`, why: `In ${SIGNS[engine.positions(s.from)[g].sign]}.`, long: SLOW.includes(g), good: null });
    for (const g of ['Jupiter', 'Saturn'] as Graha[]) for (const s of changes((ms) => nak(engine.positions(ms)[g].lon), now, to, 10 * DAY, 3600000).slice(1)) list.push({ ms: s.from, what: `${g} enters the star ${NAKS[s.value]}`, why: 'A change of star.', long: true, good: null }); return list.sort((a, b) => a.ms - b.ms);
  }, [engine, natal, now, span]);
  const reasons = [...periodReasons(natal, pick.lord), ...(role(natal, pick.lord)?.why ?? []), ...pair(natal, pick.main as Graha, pick.lord), ...vigour(natal, pick.lord), ...apart(natal, pick.main as Graha, pick.lord)], notes = reasons.filter((r) => r.side === 'note'), tied = TOPICS.map((t) => [t, links(natal, pick.lord, t)] as const).filter((x) => x[1].length);
  return <div className="page"><h1>Timing</h1><Scene name="timing" size="band" /><p className="lead">Which period runs, which planets move, and what of your own life fell where. {sample && 'This is the invented sample chart.'}</p>
    <Plate title="Running now" kind="tradition"><dl className="defs"><Line name="Main period (Mahadasha)" p={per.md} /><Line name="Sub-period (Antardasha)" p={per.ad} /><Line name="Third level (Pratyantar)" p={per.pd} /><Line name="Fourth level (Sookshma)" p={fine} />{sg && <div><dt>Jaimini sign period</dt><dd>{SIGNS[sg.sign]}, until {date(sg.end)}{sub && `. Now ${SIGNS[sub.sign]}, until ${date(sub.end)}`}</dd></div>}</dl>{natal.asc === null && <p className="muted">Without a birth time, these dates can be wrong by years.</p>}<p className="muted small">The fourth level moves by days when the birth time moves by minutes. <Link href="/birthtime">How sure is your birth time?</Link></p></Plate>
    <Plate title="Look into a period" kind="tradition"><label className="field">Period<select value={i} onChange={(e) => setI(+e.target.value)}>{subs.map((s, k) => <option key={s.start} value={k}>{s.main}, {s.lord}: {date(s.start)} to {date(s.end)}</option>)}</select></label>
      {natal.asc === null ? <StateNote state="empty" title="This needs a birth time">Houses are counted from the rising sign.</StateNote> : <><h3>Subjects it touches</h3>{tied.length ? <ul className="lines">{tied.map(([t, l]) => <li key={t}><b>{TOPIC_NAME[t]}.</b> {l.join('. ')}.</li>)}</ul> : <p className="muted">None of the subjects used here.</p>}<div className="grid two loose">{(['for', 'against'] as const).map((side) => <div key={side}><h3>{side === 'for' ? 'Helping' : 'Straining'}</h3><ul className="lines">{reasons.filter((r) => r.side === side).map((r) => <li key={r.text + r.source}>{r.text} <small className="muted">{r.source}</small></li>)}{!reasons.some((r) => r.side === side) && <li className="muted">None found.</li>}</ul></div>)}</div>{notes.length > 0 && <><h3>Also said</h3><ul className="lines">{notes.map((r) => <li key={r.text + r.source}>{r.text} <small className="muted">{r.source}</small></li>)}</ul></>}</>}
      <h3>Your own events in it</h3>{inside.length ? <ul className="moves">{inside.map(({ r }) => <li key={r.id}><b>{own(r.data.title)}</b><span>{date(r.day!)}</span></li>)}</ul> : <p className="muted">None noted. <Link href="/birthtime">Add past events</Link></p>}<p className="muted small">A period is a sign in the tradition. It is not an event, and it does not say that one will happen.</p></Plate>
    <Choice label="Movements" value={span} onChange={setSpan} options={[{ value: 'year', text: 'Next 12 months' }, { value: 'five', text: 'Next 5 years, slow planets' }]} />
    <Plate title="Planets on the move" kind="astronomy"><p>Slow planets first. Their influence lasts for months or years.</p><Moves list={moves.filter((m) => m.long)} />{moves.some((m) => !m.long) && <details><summary>Faster planets, which pass in weeks</summary><Moves list={moves.filter((m) => !m.long)} /></details>}<p className="muted small">Dates are astronomy, found with {engine.eph.label}. What a place means is tradition, Phaladeepika 26.</p></Plate>
    <p className="muted"><Link href="/timeline">All periods from birth</Link> <Link href="/astrologer">What the methods say about a subject</Link></p></div>;
}
