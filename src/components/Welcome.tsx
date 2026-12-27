'use client';
import Link from 'next/link';
import { Film } from '@/components/Film';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Language } from '@/components/Language';
import { Mark } from '@/components/Shell';
import { Button, Choice, Switch } from '@/components/ui';
import { oldIndianTime, toUtc } from '@/engine/time';
import type { Place } from '@/engine/types';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { CITIES } from '@/lib/cities';
import type { Profile } from '@/lib/records';

const zones = (): string[] => { try { return Intl.supportedValuesOf('timeZone').map((z) => (z === 'Asia/Calcutta' ? 'Asia/Kolkata' : z)); } catch { return [...new Set(CITIES.map((c) => c.zone))]; } };
/** A listed city, or any place typed with its coordinates. Nothing is looked up online. */
function PlaceField({ id, label, value, onChange }: { id: string; label: string; value: Place | null; onChange: (p: Place | null) => void }) {
  const [name, setName] = useState(value?.name ?? ''), city = CITIES.find((c) => c.name.toLowerCase() === name.trim().toLowerCase()), typed = value && !city ? value : null, [lat, setLat] = useState(typed ? String(typed.lat) : ''), [lon, setLon] = useState(typed ? String(typed.lon) : ''), [zone, setZone] = useState(typed?.zone ?? 'Asia/Kolkata'), all = useMemo(() => zones(), []);
  const give = (n: string, a: string, o: string, z: string) => { const c = CITIES.find((x) => x.name.toLowerCase() === n.trim().toLowerCase()); if (c) return onChange(c); const la = Number(a), lo = Number(o); onChange(n.trim().length > 1 && a !== '' && o !== '' && Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? { name: n.trim(), lat: la, lon: lo, zone: z } : null); };
  return <div className="place"><label className="field" htmlFor={id}>{label}<input id={id} list="cities" value={name} maxLength={120} autoComplete="off" onChange={(e) => { setName(e.target.value); give(e.target.value, lat, lon, zone); }} /></label>
    {name.trim().length > 1 && !city && <fieldset><legend className="muted small">Not in the built-in list. Add its coordinates, from any map.</legend><label className="field">Latitude, north is plus<input inputMode="text" value={lat} placeholder="26.91" aria-invalid={lat !== '' && !(Math.abs(Number(lat)) <= 90)} onChange={(e) => { setLat(e.target.value); give(name, e.target.value, lon, zone); }} /></label><label className="field">Longitude, east is plus<input inputMode="text" value={lon} placeholder="75.79" aria-invalid={lon !== '' && !(Math.abs(Number(lon)) <= 180)} onChange={(e) => { setLon(e.target.value); give(name, lat, e.target.value, zone); }} /></label><label className="field">Time zone<select value={zone} onChange={(e) => { setZone(e.target.value); give(name, lat, lon, e.target.value); }}>{all.map((z) => <option key={z} value={z}>{own(z)}</option>)}</select></label></fieldset>}</div>;
}
type Form = { name: string; date: string; time: string; sure: Profile['certainty'] | null; place: Place | null; home: Place | null; fold?: 0 | 1 };
export function WelcomePage() {
  const { profile, sample, put, engine } = useApp(), go = useRouter(), was = sample ? null : profile;
  const [step, setStep] = useState(was ? 1 : 0), [ok, setOk] = useState(!!was), [f, setF] = useState<Form>({ name: was?.name ?? '', date: was?.date ?? '', time: was?.time ?? '', sure: was?.certainty ?? null, place: was?.place ?? null, home: was?.home ?? null, fold: was?.fold }), [same, setSame] = useState(!was || was.home.name === was.place.name), [bad, setBad] = useState(''), head = useRef<HTMLHeadingElement>(null), seen = useRef(false);
  useEffect(() => { if (seen.current) head.current?.focus(); seen.current = true; }, [step]);
  const today = new Date().toISOString().slice(0, 10), dateBad = f.date !== '' && (f.date > today || f.date < '1900-01-01'), timed = f.sure !== 'unknown', full = !!f.date && !dateBad && (!timed || !!f.time) && !!f.place, moment = full ? toUtc(f.date, timed ? f.time : '12:00', f.place!.zone) : null, choice = timed && moment && moment.kind !== 'ok' ? moment.kind : null;
  const ready = [ok, f.date !== '' && !dateBad, f.sure === 'unknown' || (f.sure !== null && f.time !== ''), !!f.place && (same || !!f.home), full && (!choice || f.fold !== undefined)][step], title = ['A private observatory for your days', 'When were you born?', 'What time?', 'Where?', 'Check your details'][step];
  const set = (p: Partial<Form>) => { setBad(''); setF({ ...f, fold: undefined, ...p }); };
  function save() {
    const data: Profile = { name: f.name.trim(), date: f.date, time: timed ? f.time : null, certainty: f.sure!, place: f.place!, home: same ? f.place! : f.home!, settings: profile.settings, agreed: was?.agreed || new Date().toISOString(), ...(choice && f.fold !== undefined ? { fold: f.fold } : {}) };
    try { engine.natal(data); put('profile', data, { id: 'profile', day: null, quiet: true }); go.push('/'); } catch (e) { setBad(e instanceof Error ? e.message : 'These details could not be used.'); }
  }
  return (
    <div className="welcome"><Film className="welcome-bg" priority />
      <form className="welcome-card" onSubmit={(e) => { e.preventDefault(); if (!ready) return; if (step < 4) setStep(step + 1); else save(); }}>
        <p className="brand"><Mark />Astra</p>{step === 0 && <Language wide />}<p className="muted small">Step {step + 1} of 5</p><h1 ref={head} tabIndex={-1}>{title}</h1>
        {step === 0 && <><p>Astra shows your sky and kundli, explains what tradition says about them, and keeps a record of your life. Nothing in it is a promise about the future.</p><ul className="lines"><li>Your records stay yours, to export or delete.</li><li>Health guidance never depends on your chart.</li><li>For adults, 18 and over.</li></ul><Switch label="I am 18 or over and agree to these terms" checked={ok} onChange={setOk} /></>}
        {step === 1 && <><label className="field">Date of birth<input type="date" value={f.date} max={today} min="1900-01-01" aria-invalid={dateBad} onChange={(e) => set({ date: e.target.value })} />{dateBad && <span className="err">Choose a date from 1900 to today.</span>}</label><label className="field">First name (optional)<input value={f.name} maxLength={80} autoComplete="given-name" onChange={(e) => setF({ ...f, name: e.target.value })} /><span className="muted">Only used to greet you. The assistant never receives it.</span></label></>}
        {step === 2 && <><Choice label="How sure are you of the time?" value={f.sure} onChange={(sure) => set({ sure })} options={[{ value: 'exact', text: 'From a record' }, { value: 'about', text: 'Roughly' }, { value: 'unknown', text: 'Not known' }]} />{f.sure && timed && <label className="field">Time of birth<input type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} /></label>}{f.sure === 'about' && <p className="muted">The lagna moves about 1° every 4 minutes, so houses may shift.</p>}{f.sure === 'unknown' && <p className="muted">That is fine. Astra hides the lagna and finer charts, and counts houses from the Moon instead of guessing.</p>}</>}
        {step === 3 && <><datalist id="cities">{CITIES.map((c) => <option key={c.name} value={c.name} />)}</datalist><PlaceField id="born" label="Town or city of birth" value={f.place} onChange={(place) => set({ place })} /><Switch label="I live there now" note="Sunrise and Rahu Kalam use where you live" checked={same} onChange={setSame} />{!same && <PlaceField id="home" label="Where you live now" value={f.home} onChange={(home) => setF({ ...f, home })} />}</>}
        {step === 4 && <><dl className="facts"><div><dt>Date</dt><dd>{f.date}</dd></div><div><dt>Time</dt><dd>{timed ? `${f.time}${f.sure === 'about' ? ', roughly' : ''}` : 'Not known'}</dd></div><div><dt>Place</dt><dd>{own(f.place?.name)}, {own(f.place?.zone)}</dd></div><div><dt>World time</dt><dd>{moment?.kind === 'ok' ? new Date(moment.ms).toISOString().slice(0, 16).replace('T', ' ') + own(' UTC') : 'Depends on your choice below'}</dd></div></dl>
          {choice && <Choice label={choice === 'twice' ? 'Clocks went back that night, so this time happened twice. Which one?' : 'Clocks went forward, so this time was skipped. Which clock was used?'} value={f.fold ?? null} onChange={(fold) => setF({ ...f, fold: fold as 0 | 1 })} options={[{ value: 0, text: choice === 'twice' ? 'The first' : 'New clock time' }, { value: 1, text: choice === 'twice' ? 'The second' : 'Old clock time' }]} />}
          {f.place && oldIndianTime(f.date, f.place.zone) && <p className="err">Indian clocks before late 1945 changed several times, and Mumbai and Kolkata kept their own time. Check which time the record used: the lagna can move a whole sign.</p>}{bad && <p className="err" role="alert">{bad}</p>}</>}
        <div className="row">{step > 0 && <Button onClick={() => setStep(step - 1)}>Back</Button>}<Button type="submit" look="solid" disabled={!ready}>{step < 4 ? 'Continue' : 'Show my chart'}</Button>{step === 0 && <Link href="/" className="btn btn-quiet">See the sample first</Link>}{was && step === 1 && <Link href="/settings" className="btn btn-quiet">Cancel</Link>}</div>
      </form></div>);
}
