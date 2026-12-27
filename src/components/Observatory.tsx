'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Around } from '@/components/Around';
import { Body, PICTURE } from '@/components/Body';
import { AYANAMSA } from '@/components/Today';
import { Button, Choice, KindTag, Switch } from '@/components/ui';
import { SEEN, horizon } from '@/engine/horizon';
import { at } from '@/engine/time';
import { DAY, norm, type Planet } from '@/engine/types';
import { houseFrom, sign as signOf } from '@/engine/vedic';
import { useApp } from '@/lib/app';
import { BODY, GRAHAS, SIGNS, degrees, ordinal, type BodyId } from '@/lib/astro';
import type { Dot, Frame, Scene } from '@/lib/scene';

type Id = BodyId | 'Earth';
const ORDER: BodyId[] = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Rahu', 'Ketu'], PLANETS: Planet[] = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const SIZE: Record<Id, number> = { Sun: 2, Moon: 0.95, Earth: 1, Mercury: 0.75, Venus: 1, Mars: 0.85, Jupiter: 1.6, Saturn: 2, Uranus: 1.15, Neptune: 1.1, Pluto: 0, Rahu: 0.8, Ketu: 0.8 };
const radius = (id: BodyId) => (id === 'Ketu' ? 38.2 : 11.5 + ORDER.indexOf(id) * 2.67), rad = Math.PI / 180;
const xy = (lon: number, r: number): [number, number] => [+(50 - Math.cos(lon * rad) * r).toFixed(3), +(50 + Math.sin(lon * rad) * r).toFixed(3)];
/** Distances are squeezed so that Mercury and Neptune fit in one picture. The page says so. */
const squeeze = (au: number) => 2.05 * Math.pow(au, 0.5) + 0.85;
const pathOf = (id: Id): string => (PICTURE[id as BodyId] as { src?: string })?.src ?? '';
function moonArt(phase: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, p = norm(phase), wax = p <= 180, half = wax ? p : 360 - p, rx = 58 * Math.cos(half * rad); c.width = c.height = 128; g.translate(64, 64); g.fillStyle = '#1b2447'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); if (!wax) g.scale(-1, 1); g.fillStyle = '#dfe4f5'; g.beginPath(); g.arc(0, 0, 58, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(rx), 58, 0, Math.PI / 2, -Math.PI / 2, rx > 0); g.fill(); return c;
}
function nodeArt(colour: string): HTMLCanvasElement { const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 128; g.translate(64, 64); g.lineWidth = 3; for (const [a, s] of [[-0.35, '#c6a15b'], [0.35, '#7a86b8']] as const) { g.strokeStyle = s; g.beginPath(); g.ellipse(0, 0, 56, 18, a, 0, 7); g.stroke(); } g.fillStyle = colour; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); return c; }
const hasGl = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } };

type View = 'earth' | 'solar' | 'flat' | 'around';
export function SkyPage() {
  const { engine, natal, now, home, prefs, date, clock, today } = useApp(), eph = engine.eph;
  const [view, setView] = useState<View>('earth'), [shift, setShift] = useState(0), [from, setFrom] = useState<string | null>(null), [picked, setPicked] = useState<Id>('Saturn'), [birth, setBirth] = useState(false), [play, setPlay] = useState(false), [gl, setGl] = useState(true), step = useRef(1);
  const base = from ? at(from, '12:00', home.zone) : now, ms = base + shift * DAY, live = !from && shift === 0, mode: View = gl || view === 'around' ? view : view === 'solar' ? 'solar' : 'flat';
  const still = prefs.calm || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { if (!play) return; let raf = 0, last = 0; const tick = (t: number) => { raf = requestAnimationFrame(tick); const gap = still ? 1000 : 16; if (t - last < gap) return; const dt = last ? Math.min(100, t - last) : 0; last = t; setShift((s) => { const n = s + (still ? 1 : (dt / 1000) * 12 * step.current); return n > 365 ? -365 : n; }); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [play, still]);
  const p = engine.positions(ms), [ur, ne] = engine.outer(ms), geo = { ...p, Uranus: ur, Neptune: ne } as Record<BodyId, typeof ur>, aya = eph.ayanamsa(ms, engine.settings.ayanamsa), asc = natal.asc ?? natal.planets.Moon.lon;
  const helio = useMemo(() => (mode === 'solar' ? Object.fromEntries(PLANETS.map((n) => [n, eph.helio(ms, n)])) as Record<Planet, { lon: number; lat: number; r: number }> : null), [mode, ms, eph]);
  const ids: Id[] = mode === 'solar' ? ['Sun', ...PLANETS] : mode === 'around' ? [...SEEN] : ORDER, chosen = ids.includes(picked) ? picked : 'Saturn', phase = norm(p.Moon.lon - p.Sun.lon), g = chosen === 'Earth' ? null : geo[chosen], node = chosen === 'Rahu' || chosen === 'Ketu', h = helio && chosen !== 'Sun' ? helio[chosen as Planet] : null;
  const fall = useCallback(() => setGl(false), []);
  const say = (id: Id) => (id === 'Earth' ? 'Earth' : `${id}, ${degrees(geo[id].lon)} ${SIGNS[geo[id].sign]}`);
  return (
    <div className="page wide"><h1>Observatory</h1>
      <p className="lead">{mode === 'solar' ? 'The planets around the Sun, as they stand at this moment. Directions are true. Distances are squeezed to fit, and sizes are not to scale.' : mode === 'around' ? 'Which way to look from where you live now. The middle is overhead and the edge is the horizon.' : 'Where each body stands along the zodiac, seen from Earth. Directions are true. Distances and sizes are not to scale.'} <KindTag kind="astronomy" /></p>
      <div className="controls"><Choice hideLabel label="View" value={view} onChange={setView} options={[{ value: 'earth', text: 'From Earth' }, { value: 'solar', text: 'Around the Sun' }, { value: 'flat', text: 'Flat map' }, { value: 'around', text: 'Around you' }]} /></div>
      {!gl && view !== 'flat' && view !== 'around' && <p className="muted" role="status">This browser cannot draw 3D, so {view === 'solar' ? 'the list below shows' : 'the flat map shows'} the same positions.</p>}
      <div className="obs">
        <div className="obs-map" data-view={mode}>
          {mode === 'around' ? <Around sky={horizon(eph, ms, home)} picked={chosen as BodyId} phase={phase} onPick={setPicked} /> : mode === 'flat' ? <Flat lon={(id) => geo[id].lon} picked={chosen as BodyId} natal={birth ? GRAHAS.map((b) => ({ id: b, lon: natal.planets[b].lon })) : []} /> : gl && <Space mode={mode} geo={geo} helio={helio} aya={aya} phase={phase} picked={chosen} natal={birth && mode === 'earth' ? GRAHAS.map((b) => natal.planets[b].lon) : []} still={still} onLost={fall} ids={ids} say={say} onPick={setPicked} />}
          {mode === 'flat' && ORDER.map((id) => { const [x, y] = xy(geo[id].lon, radius(id)); return <button key={id} type="button" className="obs-body" data-body={id} style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={chosen === id} aria-label={say(id)} onClick={() => setPicked(id)}><Body id={id} size={['Sun', 'Saturn', 'Jupiter'].includes(id) ? 40 : 30} phase={phase} /><span>{id}</span></button>; })}
          {mode === 'solar' && !gl && <ul className="lines">{PLANETS.map((n) => <li key={n}><Button look="quiet" onClick={() => setPicked(n as Id)}>{n}</Button> {helio![n].r.toFixed(2)} AU from the Sun</li>)}</ul>}
        </div>
        <aside className="obs-panel">
          <div className="obs-hero" key={chosen}>{chosen === 'Earth' ? <Body id="Earth" size={230} /> : <Body id={chosen} size={230} phase={phase} />}<svg viewBox="-100 -100 200 200" aria-hidden="true"><ellipse rx="96" ry="30" transform="rotate(-18)" pathLength="100" /></svg></div>
          <h2>{chosen} {chosen !== 'Earth' && <span lang="hi">{BODY[chosen].hindi}</span>}</h2>
          <dl className="facts">
            {g && <><div><dt>From Earth</dt><dd>{degrees(g.lon)} {SIGNS[g.sign]}</dd></div>
              <div><dt>Motion</dt><dd>{node && engine.settings.node === 'mean' ? 'Backward, as always' : Math.abs(g.speed) <= 0.004 ? 'Nearly still' : g.speed < 0 ? 'Retrograde' : 'Forward'}</dd></div></>}
            {h ? <><div><dt>From the Sun</dt><dd>{h.r.toFixed(2)} AU</dd></div><div><dt>Heliocentric longitude</dt><dd>{degrees(norm(h.lon - aya))} {SIGNS[signOf(h.lon - aya)]}</dd></div></> : g && <div><dt>Your house</dt><dd>{(GRAHAS as readonly string[]).includes(chosen) ? `${ordinal(houseFrom(g.sign, signOf(asc)))} from ${natal.asc === null ? 'the Moon' : 'lagna'}` : 'Not used in the Vedic reading'}</dd></div>}
          </dl>
          {(GRAHAS as readonly string[]).includes(chosen) && <Link className="btn btn-line" href={`/planets/${chosen.toLowerCase()}`}>What tradition says</Link>}
        </aside>
        <div className="obs-time">
          <label htmlFor="obs-day">{date(ms, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, {clock(ms)}{live && <span className="chip">now</span>}</label>
          <input id="obs-day" type="range" min={-365} max={365} step={1} value={Math.round(shift)} onChange={(e) => { setPlay(false); setShift(+e.target.value); }} aria-valuetext={date(ms)} />
          <div className="row"><Button onClick={() => setPlay(!play)}>{play ? 'Pause' : 'Play'}</Button><Button onClick={() => { setPlay(false); setShift(0); setFrom(null); }} disabled={live}>Back to now</Button><label className="field side">Go to date<input type="date" min="1900-01-01" max="2100-12-31" value={from ?? today} onChange={(e) => { const v = e.target.value; if (v >= '1900-01-01' && v <= '2100-12-31') { setPlay(false); setShift(0); setFrom(v === today ? null : v); } }} /></label></div>
          {mode !== 'solar' && mode !== 'around' && <Switch label="Show birth positions" checked={birth} onChange={setBirth} />}
          <p className="muted small">{mode === 'solar' ? 'Heliocentric ecliptic of date' : 'Geocentric, apparent'}, sidereal with {AYANAMSA[engine.settings.ayanamsa]} ayanamsa. {eph.label} {eph.version}. Planet pictures are AI-made and the background stars are decoration.{mode !== 'flat' && mode !== 'around' && gl ? ' Drag to turn. Pinch, or hold Ctrl and scroll, to zoom. Arrow keys work too.' : ''}</p>
        </div>
      </div>
    </div>
  );
}
function Flat({ lon, picked, natal }: { lon: (id: BodyId) => number; picked: BodyId; natal: { id: string; lon: number }[] }) {
  const L = lon(picked), [x, y] = xy(L, 41), [sx, sy] = xy(L, 4);
  return <svg viewBox="0 0 100 100" role="img" aria-label="Map of the sky seen from Earth. Direction is true. Distance is not to scale.">
    {SIGNS.map((s, k) => { const [x1, y1] = xy(k * 30, 41), [x2, y2] = xy(k * 30, 48.5), [tx, ty] = xy(k * 30 + 15, 44.8); return <g key={s}><line x1={x1} y1={y1} x2={x2} y2={y2} className="obs-line" /><text x={tx} y={ty} className={signOf(L) === k ? 'on' : ''}>{s.slice(0, 3)}</text></g>; })}
    {Array.from({ length: 72 }, (_, k) => { const [x1, y1] = xy(k * 5, 41), [x2, y2] = xy(k * 5, k % 6 ? 41.8 : 43); return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className="obs-tick" />; })}
    <circle cx="50" cy="50" r="41" className="obs-ring" /><circle cx="50" cy="50" r="48.5" className="obs-ring" />
    {ORDER.map((id) => <circle key={id} cx="50" cy="50" r={radius(id)} className={id === picked ? 'obs-orbit on' : 'obs-orbit'} />)}
    {natal.map((p) => { const [a, b] = xy(p.lon, 41); return <path key={p.id} d={`M${a},${b - 1.1}L${a + 1.1},${b}L${a},${b + 1.1}L${a - 1.1},${b}Z`} className="obs-natal"><title>{`Birth ${p.id}`}</title></path>; })}
    <line x1={sx} y1={sy} x2={x} y2={y} className="obs-sight" /><circle cx="50" cy="50" r="2.2" className="obs-earth" />
  </svg>;
}
interface SpaceProps { mode: View; geo: Record<BodyId, { lon: number }>; helio: Record<Planet, { lon: number; lat: number; r: number }> | null; aya: number; phase: number; picked: Id; natal: number[]; still: boolean; onLost(): void; ids: Id[]; say(id: Id): string; onPick(id: Id): void }
/** three.js is loaded only when this view opens. The names over it are real buttons, so keyboard and screen readers get the same sky. */
function Space({ mode, geo, helio, aya, phase, picked, natal, still, onLost, ids, say, onPick }: SpaceProps) {
  const host = useRef<HTMLDivElement>(null), names = useRef(new Map<string, HTMLElement>()), scene = useRef<Scene | null>(null), [ready, setReady] = useState(false), art = useRef<{ moons: Map<number, HTMLCanvasElement>; Rahu?: HTMLCanvasElement; Ketu?: HTMLCanvasElement }>({ moons: new Map() });
  useEffect(() => {
    let on = true; if (!hasGl()) { onLost(); return; }
    import('@/lib/scene').then(({ openScene }) => { if (!on || !host.current) return; scene.current = openScene(host.current, (id) => names.current.get(id) ?? null, onLost); (globalThis as { astraScene?: MutableRefObject<Scene | null> }).astraScene = scene; setReady(true); }).catch(onLost);
    return () => { on = false; scene.current?.end(); scene.current = null; };
  }, [onLost]);
  useEffect(() => { scene.current?.still(still); }, [still, ready]);
  useEffect(() => {
    if (!ready || !scene.current) return; const a = art.current, k = Math.round(phase / 15) % 24; if (!a.moons.has(k)) a.moons.set(k, moonArt(k * 15)); /* 24 pictures at most */ a.Rahu ??= nodeArt('#b3a1ff'); a.Ketu ??= nodeArt('#ff9d8a'); 
    const spot = (lon: number, r: number, up = 0): [number, number, number] => [r * Math.cos(lon * rad), up, -r * Math.sin(lon * rad)], pic = (id: Id) => (id === 'Moon' ? a.moons.get(k)! : id === 'Rahu' || id === 'Ketu' ? a[id]! : pathOf(id)); let f: Frame;
    if (mode === 'solar' && helio) f = { zodiac: null, marks: [], picked, dots: [{ id: 'Sun', x: 0, y: 0, z: 0, size: 2, art: pic('Sun') }, ...PLANETS.map((n): Dot => { const q = helio[n], r = squeeze(q.r), [x, , z] = spot(q.lon - aya, r * Math.cos(q.lat * rad)); return { id: n, x, z, y: r * Math.sin(q.lat * rad), size: SIZE[n] * 0.72, art: pic(n), ring: r }; })] };
    else f = { zodiac: 11.6, marks: natal.map((l) => spot(l, 11.6)), picked, dots: [...ORDER.map((id): Dot => { const r = 2.1 + Math.min(9, ORDER.indexOf(id)) * 0.98, [x, y, z] = spot(geo[id].lon, r); return { id, x, y, z, size: SIZE[id], art: pic(id), ring: r }; }), { id: 'Earth', x: 0, y: 0, z: 0, size: 1.3, art: pic('Earth') }, ...SIGNS.map((s, i): Dot => { const [x, y, z] = spot(i * 30 + 15, 12.45); return { id: `sign-${s}`, x, y, z, size: 0.001, art: pic('Earth') }; })] };
    scene.current.show(f);
  }, [ready, mode, geo, helio, aya, phase, picked, natal]);
  const hold = (id: string) => (el: HTMLElement | null) => { if (el) names.current.set(id, el); else names.current.delete(id); };
  return <div ref={host} className="space" tabIndex={0} role="group" aria-label="3D sky. Arrow keys turn it, plus and minus zoom.">
    {!ready && <p className="muted" role="status">Loading the 3D view</p>}
    {ids.map((id) => <button key={id} ref={hold(id)} type="button" className="space-name" data-body={id} aria-pressed={picked === id} aria-label={say(id)} onClick={() => onPick(id)}><span>{id}</span></button>)}
    {mode === 'earth' && SIGNS.map((s) => <span key={s} ref={hold(`sign-${s}`)} className="space-sign" aria-hidden="true">{s.slice(0, 3)}</span>)}
  </div>;
}
