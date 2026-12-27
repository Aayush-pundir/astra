'use client';
import { yogas } from '@/engine/yogas';
import { Scene } from '@/components/Scene';
import { useState } from 'react';
import { Plate } from '@/components/ui';
import { DAY } from '@/engine/types';
import { NAKS, houseFrom, nak } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { BODY, SIGNS, degrees, ordinal } from '@/lib/astro';

export function Dashas() {
  const { natal, engine, now, date } = useApp(), list = natal.dasha.slice(0, 9), cur = list.findIndex((d) => d.end > now), [i, setI] = useState(Math.max(0, cur)), md = list[i], birth = natal.ms, year = (ms: number) => new Date(ms).getUTCFullYear();
  return (
    <>
      <div className="dasha" role="group" aria-label="Main periods">{list.map((d, k) => <button key={d.start} type="button" aria-pressed={i === k} style={{ flexGrow: (d.end - Math.max(d.start, birth)) / 1e10, '--hue': BODY[d.lord].hue } as React.CSSProperties} onClick={() => setI(k)}><b>{d.lord}</b><small>to {year(d.end)}</small>{k === cur && <span className="sr">running now</span>}</button>)}</div>
      <h3>{md.lord} period {i === cur && <span className="chip">running now</span>}</h3>
      <ol className="subs">{md.subs.filter((s) => s.end > birth).map((s) => { const on = s.start <= now && now < s.end; return <li key={s.lord} className={on ? 'on' : ''} aria-current={on || undefined}><b>{s.lord}</b><span>{date(Math.max(s.start, birth))} to {date(s.end)}</span></li>; })}</ol>
      <p className="muted small">Counted with a year of {engine.settings.dashaYear} days. Other software may use a different year or Moon position, which can move these dates by days.{natal.range ? ' Your birth time is not known, so these dates are only rough.' : natal.birth.certainty === 'about' ? ' Your birth time is approximate, so treat these dates as approximate too.' : ''}</p>
    </>);
}
export function TimelinePage() {
  const { engine, now, date, clock, natal } = useApp(), hour = Math.floor(now / 3600000) * 3600000, moves = engine.ingresses(hour, hour + 90 * DAY), base = natal.asc ?? natal.planets.Moon.lon;
  return <div className="page"><h1>Timeline</h1><Scene name="periods" /><Plate title="Vimshottari dasha" kind="tradition"><Dashas /></Plate>
    <Plate title="Sign changes in the next 90 days" kind="astronomy"><ul className="moves">{moves.map((m) => <li key={m.id + m.ms}><time dateTime={new Date(m.ms).toISOString()}>{date(m.ms, { day: 'numeric', month: 'short' })}, {clock(m.ms)}</time><span><b>{m.id}</b> enters {SIGNS[m.to]}, your {ordinal(houseFrom(m.to, Math.floor(base / 30)))} {natal.asc === null ? 'from the Moon' : 'house'}</span></li>)}</ul><p className="muted small">The Moon changes sign about every two days and is left out.</p></Plate></div>;
}
/** Methods that disagree with each other or with the main reading. Shown side by side and never mixed into the daily reading. */
export function SystemsPage() {
  const { engine, natal, now, date } = useApp(), timed = natal.asc !== null, kp = engine.kp(natal.ms, timed ? natal.birth.place : null), yog = engine.yogini(natal).filter((y) => y.end > now).slice(0, 5), sade = engine.sadeSati(natal, now - 3 * 365 * DAY, now + 30 * 365 * DAY).filter((x) => x.end > now).slice(0, 4);
  return <div className="page"><h1>Other methods</h1><p className="lead">Each of these is its own tradition with its own rules. None of them changes your daily reading.</p>
    <Plate title="Yogas and doshas" kind="tradition"><dl className="defs">{[...engine.notes(natal), ...yogas(natal)].map((x) => <div key={x.name}><dt>{x.name} <span className="chip">{x.result}</span></dt><dd>{x.about} <small>{x.source}.</small></dd></div>)}</dl></Plate>
    <div className="grid two">
      <Plate title="Sade Sati" kind="tradition">{sade.length ? <ul className="moves">{sade.map((x) => <li key={x.start}><b>{x.phase}</b><span>{x.start <= now ? 'Now' : date(x.start)} to {date(x.end)}</span></li>)}</ul> : <p>Not in the next 30 years.</p>}<p className="muted small">Saturn in the signs before, on and after your birth Moon, about 7½ years in all. Tradition calls it a time of work and patience, not of doom.</p></Plate>
      <Plate title="Yogini dasha" kind="tradition"><ul className="moves">{yog.map((y) => <li key={y.start}><b>{y.name}</b><span>{y.start <= now ? 'now' : date(y.start)} to {date(y.end)}: {y.theme}</span></li>)}</ul><p className="muted small">A 36-year cycle from the birth star. It often disagrees with Vimshottari.</p></Plate>
    </div>
    <Plate title="Jaimini karakas" kind="tradition"><div className="scroll" tabIndex={0} role="region" aria-label="Jaimini karakas table"><table><thead><tr><th scope="col">Role</th><th scope="col">Planet</th><th scope="col">Stands for</th></tr></thead><tbody>{engine.karakas(natal).map((k) => <tr key={k.name}><th scope="row">{k.name}</th><td>{k.id}</td><td>{k.about}</td></tr>)}</tbody></table></div><p className="muted small">Seven-planet scheme. Some schools use eight, with Rahu.</p></Plate>
    <Plate title="KP system" kind="tradition"><p>Krishnamurti ayanamsa with Placidus house cusps. These differ from the whole-sign houses in your main chart.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="KP table"><table><thead><tr><th scope="col">Point</th><th scope="col">Position</th><th scope="col">Star</th><th scope="col">Sign lord</th><th scope="col">Star lord</th><th scope="col">Sub lord</th></tr></thead><tbody>{[...(kp.cusps?.map((c) => ({ ...c, id: `Cusp ${c.house}` })) ?? []), ...kp.planets].map((p) => <tr key={p.id}><th scope="row">{p.id}</th><td>{degrees(p.lon)} {SIGNS[Math.floor(p.lon / 30)]}</td><td>{NAKS[nak(p.lon)]}</td><td>{p.sign}</td><td>{p.star}</td><td>{p.sub}</td></tr>)}</tbody></table></div>
      {!kp.cusps && <p className="muted">{timed ? 'Cusps cannot be shown here: Placidus houses do not exist this far north or south, or the backup calculation is in use.' : 'Cusps need a birth time.'}</p>}</Plate>
  </div>;
}
