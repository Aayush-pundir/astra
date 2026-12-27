'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Choice, Plate, StateNote } from '@/components/ui';
import { house, nearSun, study, type Reason, type Subject } from '@/engine/analysis';
import { HOUSES } from '@/engine/tables';
import { sign } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { SIGNS, ordinal } from '@/lib/astro';
const NAMES: Record<Subject, string> = { career: 'Career', money: 'Money', partner: 'Partnership', learning: 'Learning', home: 'Home', spirit: 'Inner life' }, LEAN = { good: 'More supports than strains', mixed: 'Supports and strains are close', hard: 'More strains than supports' };
const Reasons = ({ list, side }: { list: Reason[]; side: Reason['side'] }) => { const l = list.filter((r) => r.side === side); return l.length ? <ul className="lines">{l.map((r) => <li key={r.text}>{r.text} <small className="muted">{r.source}</small></li>)}</ul> : <p className="muted">None found.</p>; };
/** Birth chart, divisional chart and timing are kept as three layers. No layer is averaged into another. */
export function StudyPage() {
  const { engine, natal, now, date, sample } = useApp(), [s, setS] = useState<Subject>('career'), [h, setH] = useState(1), x = study(engine, natal, s, now), one = house(natal, h), sun = nearSun(natal).filter((p) => p.hidden);
  return <div className="page"><h1>Study your chart</h1><p className="lead">Every reason, on both sides, with its verse. {sample && 'This is the invented sample chart.'}</p>
    {natal.asc === null ? <StateNote state="empty" title="This needs a birth time">Houses are counted from the rising sign. Without a time there is nothing honest to show.</StateNote> : <>
      <Choice label="Subject" value={s} onChange={setS} options={(Object.keys(NAMES) as Subject[]).map((k) => ({ value: k, text: NAMES[k] }))} />
      {x.houses.map((k) => <Plate key={k.n} id={`house-${k.n}`} title={`${ordinal(k.n)} house: ${HOUSES[k.n - 1]}`} kind="tradition"><p><b>{LEAN[k.lean]}.</b> {SIGNS[k.sign]}, ruled by {k.lord}.</p><div className="grid two loose"><div><h3>Supports</h3><Reasons list={k.reasons} side="for" /></div><div><h3>Strains</h3><Reasons list={k.reasons} side="against" /></div></div>{k.reasons.some((r) => r.side === 'note') && <details><summary>Also noted</summary><Reasons list={k.reasons} side="note" /></details>}</Plate>)}
      <Plate title={`The D${x.divided.n} chart`} kind="tradition"><div className="scroll" tabIndex={0} role="region" aria-label="Divisional positions"><table><thead><tr><th scope="col">Planet</th><th scope="col">Sign there</th><th scope="col">Standing</th></tr></thead><tbody>{x.divided.lines.map((l) => <tr key={l.id}><th scope="row">{l.id}</th><td>{SIGNS[l.sign]}{l.same && ', same as at birth'}</td><td>{l.dignity ?? 'Texts disagree'}</td></tr>)}</tbody></table></div><p className="muted small">BPHS 7, v1-6 names this chart for the subject. <Link href="/charts">See all charts</Link></p></Plate>
      <Plate title="Where the chart disagrees with itself">{x.clash.length ? <ul className="lines">{x.clash.map((c) => <li key={c}>{c}</li>)}</ul> : <p>No clear clash in the rules used.</p>}</Plate>
      <Plate title="Times linked to this subject" kind="tradition"><ul className="moves">{x.timing.filter((t) => t.linked.length).slice(0, 8).map((t) => <li key={t.from}><b>{t.main}, {t.sub}</b><span>{t.from <= now ? 'Now' : date(t.from)} to {date(t.to)}. {t.linked.join('. ')}.</span></li>)}</ul><p className="muted small">These are the periods tradition would look at. They do not say that something will happen. <Link href="/forecasts">Write a forecast down and check it</Link></p></Plate>
      <Plate title="How far to trust this"><dl className="defs">{x.sure.map((u) => <div key={u.what}><dt>{u.what} <span className="chip">{u.word}</span></dt><dd>{u.why}</dd></div>)}</dl><p className="muted small">Six separate answers. None of them is a chance that something happens.</p></Plate>
      <Plate title="Any house" kind="tradition"><label className="field">House<select value={h} onChange={(e) => setH(+e.target.value)}>{HOUSES.map((t, i) => <option key={t} value={i + 1}>{ordinal(i + 1)}: {t}</option>)}</select></label>{one && <><p>{SIGNS[one.sign]}. {one.placement.text[0].toUpperCase() + one.placement.text.slice(1)}. <small className="muted">{one.placement.source}{one.placement.soft && '. The text is harsher here, and was softened'}</small></p><h3>Supports</h3><Reasons list={one.reasons} side="for" /><h3>Strains</h3><Reasons list={one.reasons} side="against" /></>}</Plate></>}
    <Plate title="Close to the Sun at birth" kind="astronomy">{sun.length ? <ul className="lines">{sun.map((p) => <li key={p.id}>{p.id} was {p.gap.toFixed(1)}° from the Sun, inside the {p.limit}° where the old text says it is lost in the light.</li>)}</ul> : <p>No planet was lost in the Sun’s light.</p>}<p className="muted small">Surya Siddhanta 9, v6-9, which counts rising time. Plain degrees are used here, so the edge is approximate.</p></Plate>
    <p className="muted">Your Moon sign is {SIGNS[sign(natal.planets.Moon.lon)]}. <Link href="/library">Rules, sources and limits</Link></p></div>;
}
