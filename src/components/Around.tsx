'use client';
import { useEffect, useRef, useState } from 'react';
import { Body } from '@/components/Body';
import { Button } from '@/components/ui';
import { SEEN, WAY, heading, wayOf, type Spot } from '@/engine/horizon';
import type { BodyId } from '@/lib/astro';

type Compass = 'off' | 'wait' | 'on' | 'none' | 'no';
type Ask = { requestPermission?: () => Promise<'granted' | 'denied'> };
const at = (az: number, alt: number): [number, number] => { const r = (44 * (90 - alt)) / 90, a = (az * Math.PI) / 180; return [50 + r * Math.sin(a), 50 - r * Math.cos(a)]; };
/** The sky over the person's place as a round map: the middle is overhead, the edge is the horizon. With the compass on, the top is where the phone points. */
export function Around({ sky, picked, phase, onPick }: { sky: Record<(typeof SEEN)[number], Spot>; picked: BodyId; phase: number; onPick: (id: BodyId) => void }) {
  const [state, setState] = useState<Compass>('off'), [face, setFace] = useState(0), stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const off = () => { stop.current?.(); stop.current = null; setState('off'); setFace(0); };
  const start = async () => {
    if (typeof DeviceOrientationEvent === 'undefined') { setState('none'); return; }
    try { const ask = (DeviceOrientationEvent as unknown as Ask).requestPermission; if (ask && (await ask.call(DeviceOrientationEvent)) !== 'granted') { setState('no'); return; } } catch { setState('no'); return; }
    stop.current?.(); setState('wait'); let last = -1e9;
    const hear = (e: Event) => { const h = heading(e as DeviceOrientationEvent, screen.orientation?.angle ?? 0); if (h === null || e.timeStamp - last < 80) return; last = e.timeStamp; clearTimeout(timer); setState('on'); setFace(Math.round(h) % 360); };
    const timer = setTimeout(() => { stop.current?.(); stop.current = null; setState('none'); }, 3000);
    addEventListener('deviceorientationabsolute', hear); addEventListener('deviceorientation', hear);
    stop.current = () => { clearTimeout(timer); removeEventListener('deviceorientationabsolute', hear); removeEventListener('deviceorientation', hear); };
  };
  const s = sky[picked as (typeof SEEN)[number]], gap = Math.round((((s.az - face) % 360) + 540) % 360 - 180), up = SEEN.filter((n) => sky[n].alt > 0);
  return <>
    <div className="dome"><svg viewBox="0 0 100 100" role="img" aria-label="Round map of the sky over you. The middle is overhead and the edge is the horizon.">
      {[44, 29.33, 14.67].map((r) => <circle key={r} cx="50" cy="50" r={r} className="obs-ring" />)}
      {WAY.map((w, i) => { const [x, y] = at(i * 45 - face, -8.5), [a, b] = at(i * 45 - face, 0); return <g key={w}><line x1="50" y1="50" x2={a} y2={b} className="obs-tick" /><text x={x} y={y} className={i ? '' : 'on'}>{w.split('-').map((p) => p[0].toUpperCase()).join('')}</text></g>; })}
      {s.alt > 0 && <line x1="50" y1="50" x2={at(s.az - face, s.alt)[0]} y2={at(s.az - face, s.alt)[1]} className="obs-sight" />}
    </svg>
    {up.map((id) => { const [x, y] = at(sky[id].az - face, sky[id].alt); return <button key={id} type="button" className="obs-body" data-body={id} style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={picked === id} aria-label={`${id}: ${wayOf(sky[id].az)}, ${Math.round(sky[id].alt)}° high`} onClick={() => onPick(id)}><Body id={id} size={['Sun', 'Saturn', 'Jupiter'].includes(id) ? 40 : 30} phase={phase} /><span>{id}</span></button>; })}</div>
    <div className="around">
      <p><b>{picked}</b>: {s.alt > 0 ? <>{wayOf(s.az)}, {Math.round(s.alt)}° high</> : 'Below the horizon now'}. {state === 'on' && s.alt > 0 && <strong>{Math.abs(gap) < 6 ? 'It is straight ahead.' : gap > 0 ? `Turn right by ${gap}°.` : `Turn left by ${-gap}°.`}</strong>}</p>
      <div className="row">{state === 'on' || state === 'wait' ? <Button onClick={off}>Stop the compass</Button> : <Button onClick={start}>Use the phone compass</Button>}</div>
      <p className="muted small" role="status">{state === 'wait' ? 'Waiting for the compass.' : state === 'on' ? 'Hold the phone flat. Metal and magnets can turn the compass by many degrees.' : state === 'no' ? 'The phone did not give permission. The map stays with north at the top.' : state === 'none' ? 'No compass was found here. Open Astra on a phone, through a secure https link.' : 'North is at the top.'}</p>
      <p className="muted small">The compass is read only while this map is open. Nothing from it is saved or sent, and no prediction uses it.</p>
      <ul className="lines">{SEEN.filter((n) => sky[n].alt <= 0).length > 0 && <li>Below the horizon: {SEEN.filter((n) => sky[n].alt <= 0).join(', ')}</li>}</ul>
    </div>
  </>;
}
