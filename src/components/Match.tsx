'use client';
import { useMemo, useState } from 'react';
import { Scene } from '@/components/Scene';
import { Button, Choice, Plate, StateNote, Switch } from '@/components/ui';
import { ctx, sign } from '@/engine/predict/core';
import { between, match } from '@/engine/predict/match';
import { nak } from '@/engine/vedic';
import { toUtc } from '@/engine/time';
import type { Birth, Place } from '@/engine';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { CITIES } from '@/lib/cities';
const zones = (): string[] => { try { return Intl.supportedValuesOf('timeZone').map((z) => (z === 'Asia/Calcutta' ? 'Asia/Kolkata' : z)); } catch { return [...new Set(CITIES.map((c) => c.zone))]; } };
/** A listed town, or any place with its coordinates. Nothing is looked up online. */
function Where({ onChange }: { onChange: (p: Place | null) => void }) {
  const [v, setV] = useState({ name: '', lat: '', lon: '', zone: 'Asia/Kolkata' }), find = (s: string) => CITIES.find((c) => c.name.toLowerCase() === s.trim().toLowerCase()), set = (p: Partial<typeof v>) => { const x = { ...v, ...p }, la = Number(x.lat), lo = Number(x.lon); setV(x); onChange(find(x.name) ?? (x.name.trim().length > 1 && x.lat.trim() && x.lon.trim() && Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? { name: x.name.trim(), lat: la, lon: lo, zone: x.zone } : null)); };
  return <div className="place"><datalist id="ma-cities">{CITIES.map((c) => <option key={c.name} value={c.name} />)}</datalist><label className="field" htmlFor="ma-p">Town or city of birth<input id="ma-p" list="ma-cities" autoComplete="off" maxLength={120} value={v.name} onChange={(e) => set({ name: e.target.value })} /></label>
    {v.name.trim().length > 1 && !find(v.name) && <fieldset><legend className="muted small">Not in the built-in list. Add its coordinates, from any map.</legend><label className="field">Latitude, north is plus<input value={v.lat} placeholder="26.91" onChange={(e) => set({ lat: e.target.value })} /></label><label className="field">Longitude, east is plus<input value={v.lon} placeholder="75.79" onChange={(e) => set({ lon: e.target.value })} /></label><label className="field">Time zone<select value={v.zone} onChange={(e) => set({ zone: e.target.value })}>{zones().map((z) => <option key={z}>{z}</option>)}</select></label></fieldset>}</div>;
}
const FITS = (f: boolean | null) => (f === null ? 'Neither' : f ? 'Agrees' : 'Does not agree'), TONE = { 1: 'Said to flow easily', 0: 'Said to be strong, either way', [-1]: 'Said to bring friction' };
/** The other person's details live only in this component. Nothing here writes a record. */
export function MatchPage() {
  const { engine, natal, now, home, sample } = useApp(), [ok, setOk] = useState(false), [name, setName] = useState(''), [date, setDate] = useState(''), [time, setTime] = useState(''), [place, setPlace] = useState<Place | null>(null), [fold, setFold] = useState<0 | 1 | null>(null), [birth, setBirth] = useState<Birth | null>(null), today = new Date(now + engine.offsetAt(now, home.zone)).toISOString().slice(0, 10), badDate = date !== '' && (date > today || date < '1900-01-01');
  const moment = date && !badDate && place && time ? toUtc(date, time, place.zone).kind : 'ok', ready = !!date && !badDate && !!place && (moment === 'ok' || fold !== null), clear = () => { setBirth(null); setName(''); setDate(''); setTime(''); setPlace(null); setFold(null); }, reset = () => setBirth(null);
  const got = useMemo(() => { if (!birth) return null; const n = engine.natal(birth), timed = !!birth.time && natal.asc !== null, loose = [natal, n].some((x) => x.range && (sign(x.range.early) !== sign(x.range.late) || nak(x.range.early) !== nak(x.range.late))); return { points: match(natal, n), sky: between(ctx(engine, natal), ctx(engine, n)).filter((x) => timed || (x.a !== 'Moon' && x.b !== 'Moon')), timed, loose }; }, [birth, engine, natal]);
  const them = own(name.trim()) || 'the other person';
  return <div className="page"><h1>Two charts</h1><Scene name="partner" /><p className="lead">Old matching customs, point by point. A chart cannot tell you what someone feels or will do.</p>
    <Plate title="Ask them first"><Switch label="They agreed to this use of their birth details" note="Without their yes, please do not go on" checked={ok} onChange={(v) => { setOk(v); if (!v) clear(); }} /><p className="muted small">Nothing about them is saved or sent. It is gone when you leave this page.</p></Plate>
    {ok && <Plate title="Their birth details"><form className="keep-form" aria-label="Their birth details" autoComplete="off" onSubmit={(e) => { e.preventDefault(); if (ready) setBirth({ name: '', date, time: time || null, certainty: time ? 'exact' : 'unknown', place: place!, ...(moment !== 'ok' ? { fold: fold! } : {}) }); }}>
      <div className="field"><label htmlFor="ma-n">Name (optional)</label><input id="ma-n" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="field"><label htmlFor="ma-d">Date of birth</label><input id="ma-d" type="date" min="1900-01-01" max={today} value={date} aria-invalid={badDate} onChange={(e) => { setDate(e.target.value); setFold(null); reset(); }} />{badDate && <span className="err">Choose a date from 1900 to today.</span>}</div>
      <div className="field"><label htmlFor="ma-t">Time of birth (optional)</label><input id="ma-t" type="time" value={time} onChange={(e) => { setTime(e.target.value); setFold(null); reset(); }} /></div>
      <Where onChange={(p) => { setPlace(p); setFold(null); reset(); }} />
      {moment !== 'ok' && <Choice label={moment === 'twice' ? 'Clocks went back that night, so this time happened twice. Which one?' : 'Clocks went forward, so this time was skipped. Which clock was used?'} value={fold} onChange={(f) => setFold(f as 0 | 1)} options={[{ value: 0, text: moment === 'twice' ? 'The first' : 'New clock time' }, { value: 1, text: moment === 'twice' ? 'The second' : 'Old clock time' }]} />}
      <div className="row"><Button type="submit" look="solid" disabled={!ready}>Compare</Button></div></form></Plate>}
    {got && <><p className="muted" role="status">You and {them}. {sample && 'This is the invented sample chart.'}</p>{got.loose && <StateNote state="empty" title="The Moon is not certain">One birth time is missing, and the Moon changed its sign or star that day. The points below may be different.</StateNote>}
      <Plate title="Indian matching points" kind="tradition"><ul className="cards">{got.points.map((p) => <li key={p.name} className="entry"><div className="entry-head"><span><b>{p.name}</b><small>About {p.about}</small></span><span className="chip">{FITS(p.fits)}</span></div><p>{p.text} <small className="muted">{p.source}</small></p></li>)}</ul><p className="muted small">No total out of 36 is given, because a sum hides what differs. Yoni and Vashya are left out: no table for them was checked.</p></Plate>
      <Plate title="Planets that meet between the charts" kind="tradition">{got.sky.length ? <ul className="cards">{got.sky.map((x) => <li key={x.a + x.b + x.name} className="entry"><b>Your {x.a}, {x.name}, their {x.b}</b><p className="muted">{TONE[x.tone]}. {x.off.toFixed(1)}° from exact.</p></li>)}</ul> : <p>No close meeting within 3 degrees.</p>}<p className="muted small">Western custom, tropical zodiac. {!got.timed && 'The Moon is left out, because a birth time is missing.'}</p></Plate>
      <Plate title="What this cannot say"><ul className="lines"><li>Whether you should be together. That is for the two of you.</li><li>What the other person thinks, feels or plans. Ask them.</li><li>Whether a marriage lasts. How you speak, share work and handle a quarrel can be seen and changed. A chart cannot.</li></ul><div className="row"><Button onClick={() => { clear(); setOk(false); }}>Clear their details now</Button></div></Plate></>}</div>;
}
