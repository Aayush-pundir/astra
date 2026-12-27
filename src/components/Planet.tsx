'use client';
import Link from 'next/link';
import { Body } from '@/components/Body';
import { Plate } from '@/components/ui';
import { DAY, type Graha } from '@/engine/types';
import { houseFrom, sign } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { BODY, GRAHAS, SIGNS, degrees, ordinal } from '@/lib/astro';
export function PlanetPage({ id }: { id: Graha }) {
  const { engine, natal, now, home, date, clock } = useApp(), t = engine.transits(natal, now).find((x) => x.id === id)!, b = natal.planets[id], node = id === 'Rahu' || id === 'Ketu', k = GRAHAS.indexOf(id), base = sign(natal.asc ?? natal.planets.Moon.lon), from = natal.asc === null ? 'sign from your Moon' : 'house';
  const hour = Math.floor(now / 3600000) * 3600000, next = id === 'Moon' ? null : engine.ingresses(hour, hour + 950 * DAY).find((x) => x.id === id);
  return (
    <div className="page"><div className="planet-head"><div><h1>{id} <span lang="hi">{BODY[id].hindi}</span></h1><p className="lead">{degrees(t.lon)} {SIGNS[t.sign]}, in the {ordinal(t.house)} {from}.</p></div><Body id={id} size={300} phase={engine.panchang(now, home).phase} priority /></div>
      <div className="grid two">
        <Plate title="In the sky" kind="astronomy"><dl className="facts"><div><dt>Nakshatra</dt><dd>{t.nakshatra}, pada {t.pada}</dd></div><div><dt>Motion</dt><dd>{node && engine.settings.node === 'mean' ? 'Backward, as always' : t.retro ? 'Retrograde' : 'Forward'}, {Math.abs(t.speed).toFixed(2)}° a day</dd></div>{next && <div><dt>Next sign</dt><dd>{SIGNS[next.to]}, {date(next.ms)}</dd></div>}<div><dt>At birth</dt><dd>{degrees(b.lon)} {SIGNS[b.sign]}, {ordinal(houseFrom(b.sign, base))} {from}</dd></div></dl><p className="muted small">{engine.eph.label}, for {clock(now)}.</p></Plate>
        <Plate title="What tradition says" kind="tradition"><p>{t.why}</p>{t.role && <p>It is also the {t.role} now, which tradition gives extra weight.</p>}<p className="muted">From the birth Moon, house {t.fromMoon}: {t.text}{t.blocked ? `, blocked now by ${t.blocked}` : ''}. {t.source}.</p></Plate>
      </div>
      <Plate title="What it touches in your birth chart" kind="tradition">{t.touches.length ? <ul className="lines">{t.touches.map((x) => <li key={x}>{x[0].toUpperCase() + x.slice(1)}.</li>)}</ul> : <p className="muted">No contact with a birth planet today.</p>}{node && <p className="muted">Schools disagree on whether {id} casts aspects, so none are counted here.</p>}</Plate>
      <nav className="row" aria-label="Other planets"><Link className="btn btn-line" href={`/planets/${GRAHAS[(k + 8) % 9].toLowerCase()}`}>{GRAHAS[(k + 8) % 9]}</Link><Link className="btn btn-line" href={`/planets/${GRAHAS[(k + 1) % 9].toLowerCase()}`}>{GRAHAS[(k + 1) % 9]}</Link><Link className="btn btn-quiet" href="/sky">Back to the sky</Link></nav>
    </div>);
}
