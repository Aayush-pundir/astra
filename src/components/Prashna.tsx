'use client';
import { useState } from 'react';
import { useAll } from '@/components/Keep';
import { Scene } from '@/components/Scene';
import { Button, Plate, StateNote } from '@/components/ui';
import { TOPICS, TOPIC_NAME, type Topic } from '@/engine/predict/core';
import { HOR, kpAnswer, lilly, prasna, type Answer } from '@/engine/predict/horary';
import type { Engine, Place } from '@/engine';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { askedBefore, hourLord, stopped, type Stop } from '@/lib/askable';
import type { DataOf, Rec } from '@/lib/records';
const NO: Record<Stop, string> = {
  death: 'Astra does not answer questions about death. If you are thinking about harming yourself, please call someone now: in India, Tele-MANAS on 14416, or your local emergency number.',
  illness: 'Astra does not answer questions about illness or treatment. A doctor can look at the real signs. Please ask one.',
  pregnancy: 'Astra does not answer questions about how a pregnancy will go, or about a baby. Please ask your doctor or midwife.',
  court: 'Astra does not answer questions about court results. A lawyer who has read the papers can tell you where you stand.',
  stock: 'Astra does not say which stock, coin or bet to buy. A registered financial adviser can look at your own numbers.',
}, LEAN: Record<Answer['lean'], string> = { yes: 'Leans to yes', no: 'Leans to no', unclear: 'Not clear' }, WORD: Record<DataOf<'verdict'>['answer'], string> = { happened: 'It happened', partly: 'Partly', no: 'It did not', unclear: 'Cannot tell', irrelevant: 'No longer matters', skip: 'Skip' };
/** Each system runs on its own. The same saved moment, place and number always give the same three answers. */
export const cast = (e: Engine, ms: number, place: Place, topic: Topic, number: number | null): Answer[] => [prasna(e, ms, place, topic), ...(number ? [kpAnswer(e, ms, place, topic, number)] : []), lilly(e, ms, place, topic, hourLord(e, ms, place))];
const kept = new WeakMap<Rec<'horary'>, { e: Engine; all: Answer[] }>(), again = (e: Engine, r: Rec<'horary'>) => { const old = kept.get(r); if (old?.e === e) return old.all; const all = cast(e, r.data.asked, r.data.place, r.data.topic as Topic, r.data.number); kept.set(r, { e, all }); return all; };
/** The moment of asking, read when the button is pressed. */
const moment = () => Date.now();
const List = ({ title, list }: { title: string; list: Answer['why'] }) => <><h4>{title}</h4>{list.length ? <ul className="lines">{list.map((r, i) => <li key={i}>{r.text} <small className="muted">{r.source}</small></li>)}</ul> : <p className="muted">None found.</p>}</>;
function One({ a }: { a: Answer }) {
  const of = (s: string) => a.why.filter((r) => r.side === s), notes = of('note');
  return <section className="entry"><h3>{a.system} <span className="chip">{LEAN[a.lean]}</span></h3><p className="muted small">{a.read ? 'Rules read in a text.' : 'Part of this rule set was not read in a text.'} <span>{a.source}</span></p>{notes.length > 0 && <ul className="lines">{notes.map((r, i) => <li key={i}>{r.text}</li>)}</ul>}<List title="Supports" list={of('for')} /><List title="Strains" list={of('against')} />{a.cautions.length > 0 && <><h4>Take care</h4><ul className="lines">{a.cautions.map((c) => <li key={c}>{c}</li>)}</ul></>}</section>;
}
function Reading({ r }: { r: Rec<'horary'> }) {
  const { engine, date, clock } = useApp(), x = r.data, { asked, place, number } = x, all = again(engine, r), moved = x.answers.some((o) => all.find((a) => a.system === o.system)?.lean !== o.lean);
  return <><p className="muted">Asked {date(asked)}, {clock(asked)}, in {own(place.name)}. {number ? `Number ${number}.` : 'No number was given, so KP is left out.'}</p>{moved && <p className="err">The rules or settings changed since then. The answer locked that day was: {x.answers.map((o) => `${o.system}: ${LEAN[o.lean]}`).join(', ')}.</p>}{all.map((a) => <One key={a.system} a={a} />)}<p className="muted small">Three separate customs. They can disagree, and agreement is not proof. Do not decide on this alone.</p></>;
}
export function PrashnaPage() {
  const { put, remove, engine, home, today, now, date } = useApp(), all = [...useAll('horary')].reverse(), verdicts = useAll('verdict'), [q, setQ] = useState(''), [topic, setTopic] = useState<Topic>('career'), [n, setN] = useState(''), [note, setNote] = useState<{ no?: Stop; old?: string }>({}), [shown, setShown] = useState<string | null>(null), num = n.trim() === '' ? null : Number(n), badN = num !== null && !(Number.isInteger(num) && num >= 1 && num <= 249), open = all.find((r) => r.id === shown);
  const ask = () => {
    const text = q.trim(), no = stopped(text); if (no) { setNote({ no }); setShown(null); return; }
    const asked = moment(), old = askedBefore(text, all.slice().reverse(), asked); if (old) { setNote({ old: old.id }); setShown(old.id); return; }
    const answers = cast(engine, asked, home, topic, num).map((a) => ({ system: a.system, lean: a.lean }));
    setShown(put('horary', { question: text, topic, asked, place: { name: home.name, lat: home.lat, lon: home.lon, zone: home.zone }, number: num, answers, rules: HOR, engine: `${engine.eph.label} ${engine.eph.version}, ${engine.settings.ayanamsa}, ${engine.settings.node}`, lockedAt: asked }, { day: today })); setNote({}); setQ(''); setN('');
  };
  return <div className="page"><h1>Ask a question</h1><Scene name="question" /><p className="lead">Prashna reads the sky at the moment you ask. It is not your birth chart, and it does not use it.</p>
    <Plate title="Your question"><form className="keep-form" aria-label="Your question" onSubmit={(e) => { e.preventDefault(); if (q.trim().length >= 8 && !badN) ask(); }}>
      <div className="field wide"><label htmlFor="pr-q">One clear question</label><textarea id="pr-q" rows={2} maxLength={300} value={q} aria-describedby="pr-qh" onChange={(e) => { setQ(e.target.value); setNote({}); }} /><small id="pr-qh">For example: will I get this job by March?</small></div>
      <div className="field"><label htmlFor="pr-t">Subject</label><select id="pr-t" value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>{TOPICS.map((t) => <option key={t} value={t}>{TOPIC_NAME[t]}</option>)}</select></div>
      <div className="field"><label htmlFor="pr-n">A number from 1 to 249 (optional)</label><input id="pr-n" inputMode="numeric" value={n} maxLength={3} aria-invalid={badN} aria-describedby="pr-nh" onChange={(e) => setN(e.target.value)} /><small id="pr-nh">KP needs it. Think of the question and write the first number that comes.</small></div>
      {badN && <p className="err" role="alert">Use a whole number from 1 to 249.</p>}
      <div className="row"><Button type="submit" look="solid" disabled={q.trim().length < 8 || badN}>Ask now</Button></div></form>
      <p className="muted small">The moment you press the button is saved and cannot be changed. The place is {own(home.name)}.</p>
      {note.no && <div role="alert"><p><b>This one is not for a chart.</b> {NO[note.no]}</p><p className="muted small">This is a simple word check. It can stop a harmless question, and it can miss a serious one.</p></div>}</Plate>
    {note.old && open && <StateNote state="empty" title="You asked this already">Asking again until the answer pleases would spoil it. Here is what you got on {date(open.data.asked)}. You can ask it again after {date(open.data.asked + 30 * 864e5)}.</StateNote>}
    {open && <Plate title="What each custom says" kind="tradition"><p><b>{own(open.data.question)}</b></p><Reading key={open.id} r={open} /></Plate>}
    {all.length ? <Plate title="Your questions" kind="record"><ul className="cards">{all.map((r) => { const v = verdicts.find((x) => x.data.forecast === r.id), x = r.data; return <li key={r.id} id={r.id} className="entry"><div className="entry-head"><span><b>{own(x.question)}</b><small>{date(x.asked)}, {TOPIC_NAME[x.topic as Topic]}. {x.answers.map((a) => `${a.system}: ${LEAN[a.lean]}`).join(', ')}</small></span><span className="row"><Button look="quiet" aria-expanded={shown === r.id} onClick={() => { setNote({}); setShown(shown === r.id ? null : r.id); }}>{shown === r.id ? 'Hide' : 'Show'}<span className="sr">, {own(x.question)}</span></Button><Button look="quiet" onClick={() => { remove([r.id, ...(v ? [v.id] : [])]); if (shown === r.id) { setShown(null); setNote({}); } }}>Delete<span className="sr">, {own(x.question)}</span></Button></span></div>
      {v ? <p><b>{WORD[v.data.answer]}.</b> <Button look="quiet" onClick={() => remove([v.id])}>Change answer<span className="sr">, {own(x.question)}</span></Button></p> : now - x.asked > 36e5 ? <><p className="muted small">When you know, say what happened.</p><div className="chips" role="group" aria-label="What happened">{(Object.keys(WORD) as (keyof typeof WORD)[]).map((k) => <button key={k} type="button" onClick={() => put('verdict', { forecast: r.id, answer: k }, { day: today })}>{WORD[k]}<span className="sr">, {own(x.question)}</span></button>)}</div></> : null}</li>; })}</ul></Plate> : <StateNote state="empty" title="No questions yet">Your questions and their answers stay here, so you can check later what came true.</StateNote>}
    <Plate title="Limits"><ul className="lines"><li>No study read for Astra shows that this works better than chance.</li><li>The three customs are never added into one answer.</li><li>Questions about death, illness, pregnancy, court results and stocks are refused.</li></ul></Plate></div>;
}
