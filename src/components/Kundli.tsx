'use client';
import { useRef, type KeyboardEvent } from 'react';
import { BODY, HOUSES, SIGNS, type BodyId } from '@/lib/astro';
import { northCells, southCells } from '@/lib/kundli';

type Placement = { id: string; sign: number };
interface Props { asc: number; natal: Placement[]; transit?: Placement[]; style: 'north' | 'south'; selected: number | null; onSelect: (house: number) => void; name: string }

/** One tab stop. Arrow keys move through the houses. */
export function Kundli({ asc, natal, transit = [], style, selected, onSelect, name }: Props) {
  const cells = (style === 'north' ? northCells(asc) : southCells(asc)).sort((a, b) => a.house - b.house);
  const refs = useRef<(SVGGElement | null)[]>([]);
  const move = (e: KeyboardEvent, h: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); const n = ((h - 1 + step + 12) % 12) + 1; onSelect(n); refs.current[n]?.focus(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(h); }
  };
  const inside = (list: Placement[], sign: number) => list.filter((p) => p.sign === sign).map((p) => p.id as BodyId);
  const row = (ids: BodyId[], x: number, y: number, cls: string) => {
    const lines: BodyId[][] = []; for (let i = 0; i < ids.length; i += 3) lines.push(ids.slice(i, i + 3));
    return lines.map((l, i) => <text key={i} x={x} y={y + i * 17} className={cls}>{l.map((id) => BODY[id].short).join(' ')}</text>);
  };
  return (
    <svg viewBox="-3 -3 406 406" className="kundli" role="group" aria-label={`${name}, ${style === 'north' ? 'North' : 'South'} Indian style`}>
      {cells.map((c) => {
        const born = inside(natal, c.sign), now = inside(transit, c.sign), on = selected === c.house;
        const say = `House ${c.house}, ${HOUSES[c.house - 1]}, ${SIGNS[c.sign]}. ${born.length ? `Birth: ${born.join(', ')}.` : 'No birth planets.'}${now.length ? ` Now: ${now.join(', ')}.` : ''}`;
        return (
          <g key={c.house} ref={(el) => { refs.current[c.house] = el; }} role="button" tabIndex={c.house === (selected ?? 1) ? 0 : -1} aria-pressed={on} aria-label={say} onClick={() => onSelect(c.house)} onKeyDown={(e) => move(e, c.house)}>
            <polygon points={c.points} />
          </g>
        );
      })}
      <g aria-hidden="true" className="ink">
        {cells.map((c) => {
          const born = inside(natal, c.sign), now = inside(transit, c.sign), [x, y] = c.label, rows = Math.ceil(born.length / 3) + Math.ceil(now.length / 3), top = y - ((rows - 1) * 17) / 2 + 5;
          return (
            <g key={c.house}>
              <text x={c.mark[0]} y={c.mark[1]} className="sign">{c.sign + 1}</text>
              {style === 'south' && c.house === 1 && <path d={`M${c.mark[0] + 60},${c.mark[1] - 20} l26,26`} className="asc" />}
              {row(born, x, top, 'born')}{row(now, x, top + Math.ceil(born.length / 3) * 17, 'now')}
            </g>
          );
        })}
      </g>
      {style === 'south' && <text x="200" y="206" className="centre">{name}</text>}
    </svg>
  );
}
