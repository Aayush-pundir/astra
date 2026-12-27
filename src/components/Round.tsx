'use client';
import { useRef, type KeyboardEvent } from 'react';
import { GlyphMark } from '@/components/Glyph';
import { aspects } from '@/engine/vedic';
import { BODY, HOUSES, SIGNS, type BodyId } from '@/lib/astro';

type Dot = { id: string; sign: number; lon: number };
/** Pushes labels apart, keeping their order, so that close planets stay readable. The tick keeps the true place. */
export function spread(list: Dot[], gap: number): (Dot & { at: number })[] {
  const a = [...list].sort((x, y) => x.lon - y.lon), n = a.length; if (n < 2) return a.map((d) => ({ ...d, at: d.lon }));
  // Cut the circle at its widest empty place, so that a group around 0 degrees stays one group.
  const width = (i: number) => (i === n - 1 ? a[0].lon + 360 - a[i].lon : a[i + 1].lon - a[i].lon), cut = a.reduce((b, _, i) => (width(i) > width(b) ? i : b), 0);
  const s = Array.from({ length: n }, (_, k) => { const i = cut + 1 + k, d = a[i % n]; return { ...d, at: d.lon + (i >= n ? 360 : 0) }; });
  for (let k = 0; k < 500; k++) { let moved = false; for (let i = 0; i < n - 1; i++) { const short = gap - (s[i + 1].at - s[i].at); if (short > 0.01) { s[i].at -= short / 2; s[i + 1].at += short / 2; moved = true; } } if (!moved) break; }
  return s;
}
/** The birth chart as a wheel. Signs run against the clock, the lagna is on the left. Lines are full aspects by sign. */
export function Round({ asc, ascLon, natal, transit = [], selected, onSelect, name }: { asc: number; ascLon: number; natal: Dot[]; transit?: Dot[]; selected: number; onSelect(h: number): void; name: string }) {
  const refs = useRef<(SVGGElement | null)[]>([]);
  const at = (lon: number, r: number): [number, number] => { const a = ((180 + lon - ascLon) * Math.PI) / 180; return [+(Math.cos(a) * r).toFixed(2), +(-Math.sin(a) * r).toFixed(2)]; };
  const wedge = (from: number, r1: number, r2: number) => { const [a, b] = [at(from, r2), at(from + 30, r2)], [c, d] = [at(from + 30, r1), at(from, r1)]; return `M${a} A${r2},${r2} 0 0 0 ${b} L${c} A${r1},${r1} 0 0 1 ${d}Z`; };
  const move = (e: KeyboardEvent, h: number) => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (step) { e.preventDefault(); const n = ((h - 1 + step + 12) % 12) + 1; onSelect(n); refs.current[n]?.focus(); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(h); } };
  const place = Object.fromEntries(natal.map((d) => [d.id, d])), picked = (asc + selected - 1) % 12, names = (l: Dot[], s: number) => l.filter((d) => d.sign === s).map((d) => d.id).join(', ');
  return (
    <svg viewBox="-226 -226 452 452" className="kundli round" role="group" aria-label={`${name}, round chart`}>
      {Array.from({ length: 12 }, (_, i) => { const h = i + 1, s = (asc + i) % 12, born = names(natal, s), now = names(transit, s); return (
        <g key={h} ref={(el) => { refs.current[h] = el; }} role="button" tabIndex={h === selected ? 0 : -1} aria-pressed={h === selected} aria-label={`House ${h}, ${HOUSES[i]}, ${SIGNS[s]}. ${born ? `Birth: ${born}.` : 'No birth planets.'}${now ? ` Now: ${now}.` : ''}`} onClick={() => onSelect(h)} onKeyDown={(e) => move(e, h)}><path d={wedge(s * 30, 104, 192)} className="cell" /></g>); })}
      <g aria-hidden="true" className="ink">
        <circle r="104" className="hub" /><circle r="164" className="ring" />
        {aspects(natal).map((a) => { const [x1, y1] = at(place[a.from].lon, 102), [x2, y2] = at(place[a.to].lon, 102); return <line key={a.from + a.to} x1={x1} y1={y1} x2={x2} y2={y2} className={place[a.from].sign === picked || place[a.to].sign === picked ? 'look on' : 'look'} />; })}
        {Array.from({ length: 12 }, (_, i) => { const s = (asc + i) % 12, [gx, gy] = at(s * 30 + 15, 178), [hx, hy] = at(s * 30 + 15, 114); return <g key={i}><GlyphMark sign={s} x={gx} y={gy} size={19} /><text x={hx} y={hy + 4} className="sign">{i + 1}</text></g>; })}
        {spread(natal, 10).map((d) => { const [x, y] = at(d.at, 142), [a, b] = at(d.lon, 164), [c, e] = at(d.lon, 158); return <g key={d.id}><line x1={a} y1={b} x2={c} y2={e} className="mark-tick" /><text x={x} y={y + 5} className="born">{BODY[d.id as BodyId].short}</text></g>; })}
        {spread(transit, 7.5).map((d) => { const [x, y] = at(d.at, 211), [a, b] = at(d.lon, 192), [c, e] = at(d.lon, 198); return <g key={d.id}><line x1={a} y1={b} x2={c} y2={e} className="mark-now" /><text x={x} y={y + 5} className="now">{BODY[d.id as BodyId].short}</text></g>; })}
        <path d={`M${at(ascLon, 104)} L${at(ascLon, 192)}`} className="asc" />
      </g>
    </svg>);
}
