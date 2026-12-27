'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Glyph } from '@/components/Glyph';
import { Plate } from '@/components/ui';
import { NAKS, houseFrom, sign as signOf } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { ELEMENT, GRAHAS, HOUSES, MOTION, RASHIS, RULER, SIGNS, degrees, ordinal } from '@/lib/astro';
import SKY from '@/lib/stars.json';

const J2000 = Date.UTC(2000, 0, 1, 12), turn = (x: number) => ((x + 540) % 360) - 180, FIGURES = SKY.figures as { lines: number[][][]; star: [string, number, number] | null }[];
/** Real stars around one constellation. East is left, as when you look up facing south. */
function Patch({ sign }: { sign: number }) {
  const { engine, natal, now } = useApp(), f = FIGURES[sign], all = f.lines.flat(), lon0 = all[0][0], xs = all.map((p) => turn(p[0] - lon0)), ys = all.map((p) => p[1]), cx = lon0 + (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const half = Math.max((Math.max(...xs) - Math.min(...xs)) / 2 + 5, ((Math.max(...ys) - Math.min(...ys)) / 2 + 5) * 1.5, 17), k = 180 / half, H = 120, at = (l: number, b: number): [number, number] => [+(-turn(l - cx) * Math.cos((b * Math.PI) / 180) * k).toFixed(1), +(-(b - cy) * k).toFixed(1)], inside = ([x, y]: number[], m = 0) => Math.abs(x) < 180 - m && Math.abs(y) < H - m;
  // Signs start from the ayanamsa of the chart. In the fixed frame of the star list that is a constant.
  const aya = engine.eph.ayanamsa(J2000, engine.settings.ayanamsa), edge = [sign * 30, sign * 30 + 30].map((l) => at(l + aya, 0)[0]);
  const spots = [...GRAHAS.map((id) => ({ id: id as string, p: at(engine.positions(now)[id].lon + aya, engine.eph.body(now, id, engine.settings.node).lat), born: false })), { id: 'Your birth Moon', p: at(natal.planets.Moon.lon + aya, engine.eph.body(natal.ms, 'Moon', engine.settings.node).lat), born: true }].filter((s) => inside(s.p, 8));
  return (
    <figure className="patch"><svg viewBox={`-180 ${-H} 360 ${2 * H}`} role="img" aria-label={`Stars of the constellation ${SIGNS[sign]}${spots.length ? `, with ${spots.map((s) => s.id).join(', ')}` : ''}.`}>
      <rect x={Math.max(-180, Math.min(...edge))} y={-H} width={Math.max(0, Math.min(180, Math.max(...edge)) - Math.max(-180, Math.min(...edge)))} height={2 * H} className="slice" />
      {SKY.stars.map(([l, b, m], i) => { const p = at(l, b); return inside(p) && <circle key={i} cx={p[0]} cy={p[1]} r={(0.45 + Math.max(0, 5.4 - m) * 0.42).toFixed(2)} className="star" />; })}
      {f.lines.map((l, i) => <polyline key={i} points={l.map((p) => at(p[0], p[1]).join()).join(' ')} className="figure-line" />)}
      <line x1="-180" x2="180" y1={at(cx, 0)[1]} y2={at(cx, 0)[1]} className="path" />
      {f.star && <text x={at(f.star[1], f.star[2])[0]} y={at(f.star[1], f.star[2])[1] - 8} className="star-name">{f.star[0]}</text>}
      {spots.map((s) => <g key={s.id}><circle cx={s.p[0]} cy={s.p[1]} r="5" className={s.born ? 'spot-born' : 'spot'} /><text x={s.p[0]} y={s.p[1] + 15} className={s.born ? 'spot-born-name' : 'spot-name'}>{s.id}</text></g>)}
    </svg></figure>);
}
export function MoonSignPage() {
  const { engine, natal, now } = useApp(), mine = natal.planets.Moon.sign, [s, setS] = useState(mine), asc = natal.asc === null ? null : signOf(natal.asc), t = engine.transits(natal, now).filter((x) => x.sign === s), born = GRAHAS.filter((g) => natal.planets[g].sign === s), first = Math.floor((s * 30) / (360 / 27)), last = Math.floor((s * 30 + 29.99) / (360 / 27));
  return (
    <div className="page"><h1>{SIGNS[s]} <span className="muted">{RASHIS[s]}</span></h1><p className="lead">{s === mine ? <>Your Moon sign. Your birth Moon stands at <b>{degrees(natal.planets.Moon.lon)}</b>, in {natal.planets.Moon.nakshatra}.</> : <>Your Moon sign is {SIGNS[mine]}. You are looking at another sign.</>}</p>
      <div className="signs scroll" role="group" aria-label="Sign">{SIGNS.map((n, i) => <button key={n} type="button" aria-pressed={i === s} onClick={() => setS(i)}><Glyph sign={i} size={26} /><span><span aria-hidden="true">{n.slice(0, 3)}</span><span className="sr">{n}{i === mine ? ', your Moon sign' : ''}</span></span></button>)}</div>
      <Plate title={`The stars of ${SIGNS[s]}`} kind="astronomy" className="patch-plate"><Patch sign={s} /><p className="muted small">Stars are at their measured places. Blue marks are planets now. The dashed line is the Sun’s yearly path. The lighter band is the zodiac sign, an equal slice of 30°. It is not the same as the constellation, which has its own size.</p></Plate>
      <div className="grid two">
        <Plate title="The sign" kind="tradition"><dl className="facts"><div><dt>Ruler</dt><dd><Link href={`/planets/${RULER[s].toLowerCase()}`}>{RULER[s]}</Link></dd></div><div><dt>Element</dt><dd>{ELEMENT[s % 4]}</dd></div><div><dt>Nature</dt><dd>{MOTION[s % 3][0][0].toUpperCase() + MOTION[s % 3][0].slice(1)}: it {MOTION[s % 3][1]}</dd></div><div><dt>Nakshatras</dt><dd>{NAKS.slice(first, last + 1).join(', ')}</dd></div></dl><p className="muted small">Classes shared by Parashari texts. The short meaning is common convention.</p></Plate>
        <Plate title="In your chart" kind="tradition"><dl className="facts"><div><dt>{asc === null ? 'From your Moon' : 'House'}</dt><dd>{ordinal(houseFrom(s, asc ?? mine))}: {HOUSES[houseFrom(s, asc ?? mine) - 1]}</dd></div><div><dt>At birth</dt><dd>{born.length ? born.join(', ') : 'No planets'}</dd></div></dl><h3>Here now</h3>{t.length ? <ul className="lines">{t.map((x) => <li key={x.id}><Link href={`/planets/${x.id.toLowerCase()}`}>{x.id}</Link>, {degrees(x.lon)}. {x.why.split('. ')[0].replace(/\.$/, '')}.</li>)}</ul> : <p className="muted">No planets are in this sign now.</p>}</Plate>
      </div>
    </div>);
}
