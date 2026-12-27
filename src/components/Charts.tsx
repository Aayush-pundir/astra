'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Glyph } from '@/components/Glyph';
import { Kundli } from '@/components/Kundli';
import { Round } from '@/components/Round';
import { AYANAMSA } from '@/components/Today';
import { Choice, KindTag, Plate, Switch } from '@/components/ui';
import type { Graha } from '@/engine/types';
import { VARGAS, houseFrom, nak, NAKS, pada, sign as signOf, varga } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { ELEMENT, GRAHAS, HOUSES, MOTION, RASHIS, RULER, SIGNS, degrees, ordinal } from '@/lib/astro';
import { own } from '@/i18n/core';

export function ChartsPage() {
  const { engine, natal, now, prefs, put, date } = useApp(), [n, setN] = useState(1), [house, setHouse] = useState(1), [live, setLive] = useState(true), timed = natal.asc !== null;
  // Without a birth time the Moon's sign stands in as the first house, and finer charts are not shown.
  const asc = varga(n, natal.asc ?? natal.planets.Moon.lon), born = GRAHAS.map((id) => ({ id: id as string, sign: varga(n, natal.planets[id].lon) })), t = engine.transits(natal, now), show = n === 1 && live, sign = (asc + house - 1) % 12;
  const here = born.filter((p) => p.sign === sign), passing = show ? t.filter((x) => x.sign === sign) : [], rows = [...(timed ? [{ id: 'Lagna', lon: natal.asc!, retro: false }] : []), ...GRAHAS.map((g) => natal.planets[g])], known = timed ? VARGAS : VARGAS.filter((v) => v.n === 1);
  // Finer charts only say which sign a planet falls in, so there it stands at an even place in the sign.
  const wheel = born.map((b) => { const same = born.filter((x) => x.sign === b.sign); return { ...b, lon: n === 1 ? natal.planets[b.id as Graha].lon : b.sign * 30 + (30 * (same.findIndex((x) => x.id === b.id) + 1)) / (same.length + 1) }; });
  return (
    <div className="page wide"><h1>Kundli</h1>
      {!timed && <p className="lead">Your birth time is not known, so there is no lagna. Houses are counted from the Moon, and the finer charts are left out instead of guessed.</p>}
      <div className="controls">
        <label className="field">Chart<select value={n} onChange={(e) => setN(+e.target.value)}>{known.map((x) => <option key={x.n} value={x.n}>D{x.n} · {x.topic}</option>)}</select></label>
        <Choice label="Style" value={prefs.style} onChange={(style) => put('prefs', { ...prefs, style }, { id: 'prefs', day: null, quiet: true })} options={[{ value: 'north', text: 'North' }, { value: 'south', text: 'South' }, { value: 'round', text: 'Round' }]} />
        {n === 1 && <Switch label="Planets now" checked={live} onChange={setLive} />}
      </div>
      <div className="chart-grid">
        <div>{prefs.style === 'round' ? <Round asc={asc} ascLon={n === 1 && timed ? natal.asc! : asc * 30} natal={wheel} transit={show ? t : []} selected={house} onSelect={setHouse} name={`D${n}`} /> : <Kundli asc={asc} natal={born} transit={show ? t : []} style={prefs.style} selected={house} onSelect={setHouse} name={`D${n}`} />}
          <p className="legend"><span className="born">Su</span> at birth{show && <> <span className="now">Su</span> now</>}. {prefs.style === 'round' ? `Numbers are houses. Lines are full aspects by sign (BPHS 26)${n === 1 ? '' : '. Finer charts give signs, not degrees'}.` : 'Numbers are signs, 1 for Aries.'}</p></div>
        <Plate title={`House ${house}: ${HOUSES[house - 1]}`} kind="tradition" id="house">
          <p>{SIGNS[sign]} <span className="muted">({RASHIS[sign]})</span>{n === 1 && natal.sav && <>, with {natal.sav[sign]} ashtakavarga points. The average is 28.</>}</p>
          <h3>At birth</h3>{here.length ? <ul className="lines">{here.map((p) => <li key={p.id}>{p.id}</li>)}</ul> : <p className="muted">No planets in this house. That is normal: read the house through its lord.</p>}
          {show && <><h3>Passing through now</h3>{passing.length ? <ul className="lines">{passing.map((x) => <li key={x.id}><Link href={`/planets/${x.id.toLowerCase()}`}>{x.id}</Link>, {degrees(x.lon)}. {x.why.split('. ')[0]}.</li>)}</ul> : <p className="muted">None.</p>}</>}
        </Plate>
      </div>
      <Core />
      <Plate title="Birth positions" kind="astronomy" action={<Link href="/systems">Other methods</Link>}>
        <div className="scroll" tabIndex={0} role="region" aria-label="Birth positions table"><table><thead><tr><th scope="col">Body</th><th scope="col">Position</th><th scope="col">Nakshatra</th><th scope="col">{timed ? 'House' : 'From Moon'}</th></tr></thead>
          <tbody>{rows.map((p) => <tr key={p.id}><th scope="row">{p.id}{p.retro && p.id !== 'Rahu' && p.id !== 'Ketu' && <small> retrograde</small>}</th><td>{degrees(p.lon)} {SIGNS[signOf(p.lon)]}</td><td>{NAKS[nak(p.lon)]}, pada {pada(p.lon)}</td><td>{houseFrom(signOf(p.lon), signOf(natal.asc ?? natal.planets.Moon.lon))}</td></tr>)}</tbody></table></div>
        {natal.range && <p>Calculated for noon. That day the Moon moved from {degrees(natal.range.early)} {SIGNS[signOf(natal.range.early)]} to {degrees(natal.range.late)} {SIGNS[signOf(natal.range.late)]}, so dasha dates can be off by years.</p>}
        <p className="muted small">Born {date(natal.birth.date)}{natal.birth.time && timed ? `, ${natal.birth.time}` : ''}, {own(natal.birth.place.name)}. Sidereal zodiac, {AYANAMSA[engine.settings.ayanamsa]} ayanamsa {natal.ayanamsa.toFixed(3)}°, whole-sign houses, {engine.settings.node} node. {engine.eph.label} {engine.eph.version}, {engine.eph.accuracy}. <KindTag kind="astronomy" /> Positions are measured. <KindTag kind="tradition" /> House meanings are not.</p>
      </Plate>
    </div>);
}

/** The three places tradition reads first. Built from the chart, with no invented character sketch. */
function Core() {
  const { natal } = useApp(), base = signOf(natal.asc ?? natal.planets.Moon.lon), rows: [string, string, number][] = [...(natal.asc === null ? [] : [['Lagna', 'Body, self and outlook', natal.asc] as [string, string, number]]), ['Moon', 'Mind and feelings', natal.planets.Moon.lon], ['Sun', 'Self, father and authority', natal.planets.Sun.lon]];
  return <Plate title="Core of your chart" kind="tradition"><ul className="core">{rows.map(([id, about, lon]) => { const s = signOf(lon), ruler = natal.planets[RULER[s]]; return <li key={id}><Glyph sign={s} size={30} /><div><h3>{id} in {SIGNS[s]}</h3><p className="muted small">{about}</p><p>{ELEMENT[s % 4]} sign, {MOTION[s % 3][0]}: it {MOTION[s % 3][1]}. {id === 'Lagna' ? '' : `It is in your ${ordinal(houseFrom(s, base))} ${natal.asc === null ? 'sign from the Moon' : 'house'}: ${HOUSES[houseFrom(s, base) - 1].toLowerCase()}. `}{RULER[s] === id ? 'It is in its own sign.' : <>Its ruler {RULER[s]} is in {SIGNS[ruler.sign]}, {ordinal(houseFrom(ruler.sign, base))} {natal.asc === null ? 'from the Moon' : 'house'}.</>}</p><p className="muted small">Nakshatra {NAKS[nak(lon)]}, pada {pada(lon)}</p></div></li>; })}</ul><p className="row"><Link className="btn btn-line" href="/moon-sign">See your Moon sign in the stars</Link></p><p className="muted small">What each place stands for and the classes of signs are shared by Parashari texts. The short meanings are common convention.</p></Plate>;
}
