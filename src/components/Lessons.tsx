'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAll } from '@/components/Keep';
import { Scene } from '@/components/Scene';
import { Button, KindTag, Plate, StateNote } from '@/components/ui';
import { tr } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { invent, LESSONS, quizOf, type Lesson, type Question } from '@/lib/lessons';
/** A path from zero to reading a chart. Facts, tradition and testing are marked apart, and every right answer is worked out by the engine. */
export function LessonsPage() {
  const { sample } = useApp(), done = useAll('lesson'), [open, setOpen] = useState<string | null>(null), i = LESSONS.findIndex((l) => l.id === open), got = (id: string) => done.filter((d) => d.data.lesson === id).at(-1)?.data, next = LESSONS.find((l) => !got(l.id));
  if (i >= 0) return <One key={LESSONS[i].id} lesson={LESSONS[i]} n={i + 1} onOpen={setOpen} />;
  return <div className="page"><h1>Learn astrology</h1><p className="lead">Sixteen short lessons, from zero to reading a chart yourself. {sample ? 'Examples use the invented sample chart.' : 'Examples use your own chart.'}</p><Scene name="learning" size="band" />
    <Plate title="How this works"><p>Each lesson has a few lines to read, one worked example, the source, and practice. Astrology is taught here as a tradition. What is measured is marked as astronomy.</p><p className="muted">Take any lesson in any order, and come back when you like.</p>{next && <div className="row"><Button look="solid" onClick={() => setOpen(next.id)}>{done.length ? 'Go to the next lesson' : 'Begin the first lesson'}</Button></div>}</Plate>
    <Plate title="The path"><ol className="entries">{LESSONS.map((l, k) => { const d = got(l.id); return <li key={l.id}><span><b>{k + 1}. </b><b>{l.title}</b><small>{d ? `Practised, ${d.right} of ${d.of} right` : 'Not opened yet'}</small></span><span className="row"><KindTag kind={l.kind} /><Button onClick={() => setOpen(l.id)}>Open<span className="sr">, {l.title}</span></Button></span></li>; })}</ol></Plate></div>;
}
function One({ lesson: l, n, onOpen }: { lesson: Lesson; n: number; onOpen: (id: string | null) => void }) {
  const { engine, natal, now, today, sample, put } = useApp(), cards = useAll('card'), [round, setRound] = useState(0), [start] = useState(() => Math.floor(now / 864e5) + n * 31), top = useRef<HTMLHeadingElement>(null);
  const w = { engine, natal, now, made: invent(engine, start + round) }, example = l.example(w), [quiz, setQuiz] = useState<Question[]>(() => quizOf(l, w, start)), [picked, setPicked] = useState<(number | null)[]>(() => quiz.map(() => null));
  useEffect(() => { top.current?.focus(); scrollTo(0, 0); }, []);
  const mine = (i: number) => `lesson-${l.id}-${i}`, added = l.terms.every((_, i) => cards.some((c) => c.id === mine(i))), left = picked.filter((x) => x === null).length, right = picked.filter((x, i) => x === quiz[i].right).length;
  const pick = (i: number, k: number) => { if (picked[i] !== null) return; const p = picked.map((x, j) => (j === i ? k : x)); setPicked(p); if (p.every((x) => x !== null)) put('lesson', { lesson: l.id, right: p.filter((x, j) => x === quiz[j].right).length, of: quiz.length }, { id: `lesson-${l.id}`, day: today }); };
  const again = () => { const r = round + 1, q = quizOf(l, { ...w, made: invent(engine, start + r) }, start + r); setRound(r); setQuiz(q); setPicked(q.map(() => null)); };
  return <div className="page"><div className="row"><Button look="quiet" onClick={() => onOpen(null)}>All lessons</Button></div><h1 ref={top} tabIndex={-1}>{l.title}</h1><p className="lead">Lesson {n} of {LESSONS.length}</p>
    <Plate title="Read" kind={l.kind}><Scene name={l.scene} />{l.text.map((t) => <p key={t}>{t}</p>)}<p className="muted small"><b>Source</b> <span>{l.source}</span></p></Plate>
    <Plate title={sample ? 'Worked on the sample chart' : 'Worked on your chart'}>{example ? <ol className="lines">{example.map((t) => <li key={t}>{t}</li>)}</ol> : <StateNote state="empty" title="This needs a birth time">The practice below still works. It uses an invented chart.</StateNote>}{sample && <p className="muted small">This is the invented sample chart.</p>}<div className="row">{l.links.map(([h, t]) => <Link key={h} href={h} className="btn btn-line">{t}</Link>)}</div></Plate>
    <Plate title="Practice"><p className="muted">The practice chart is invented. New questions come each time.</p>{quiz.map((q, i) => <div key={`${round}-${i}`} className="entry" role="group" aria-label={`Question ${i + 1}`}><p><b>{i + 1}. </b><span>{q.q}</span></p><div className="chips">{q.options.map((o, k) => <button key={o} type="button" aria-pressed={picked[i] === k} aria-disabled={picked[i] !== null} onClick={() => pick(i, k)}>{o}</button>)}</div><div role="status">{picked[i] !== null && <><p><b>{picked[i] === q.right ? 'Right.' : 'Not this one.'}</b> {picked[i] !== q.right && <span>The answer is <b>{q.options[q.right]}</b>.</span>}</p><p className="muted">{q.why}</p></>}</div></div>)}
      {left === 0 && <><p role="status"><b>{right} of {quiz.length} right.</b> Saved.</p><div className="row"><Button look="solid" onClick={again}>New questions</Button>{n < LESSONS.length && <Button onClick={() => onOpen(LESSONS[n].id)}>Next lesson</Button>}</div></>}</Plate>
    <Plate title="Words to keep"><dl className="defs">{l.terms.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>{added ? <p className="muted">In your flash cards. <Link href="/learn">Revise them under Learn</Link></p> : <div className="row"><Button onClick={() => l.terms.forEach(([a, b], i) => { if (!cards.some((c) => c.id === mine(i))) put('card', { front: tr(a), back: tr(b), due: today, gap: 0, seen: 0, missed: 0 }, { id: mine(i), day: null }); })}>Add to flash cards</Button></div>}</Plate></div>;
}
