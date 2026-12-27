'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { EventList } from '@/components/BirthTime';
import { Bar, Stat, useAll } from '@/components/Keep';
import { Scene } from '@/components/Scene';
import { Button, Choice, Plate, StateNote, Switch } from '@/components/ui';
import { backtest, calibration, choose, interval, TEST, type Choice as Picked, type Row, type Tested } from '@/engine/predict/backtest';
import { ask } from '@/engine/predict/combine';
import { ctx, RULES_VERSION } from '@/engine/predict/core';
import { METHODS } from '@/engine/predict/methods';
import { useApp } from '@/lib/app';
import PUBLIC from '@/lib/public-test.json';
import TIMED from '@/lib/timed-test.json';
import { eventName, guesses, tally, testRange, type Answer, type By } from '@/lib/proof';
import { methodsOff, pastEvents } from '@/lib/topics';
const of100 = (x: number) => Math.round(x * 100), word = (r: Row) => (r.n < TEST.minimum ? 'Too few events to say' : r.holds ? 'More often than chance' : r.p < 0.05 && r.hits > r.expected ? 'Could be luck, because many methods were tried' : 'No better than chance'), name = (id: string) => METHODS.find((m) => m.id === id)?.name ?? id;
/** Totals only, made once by the three plans in docs/PUBLIC_TEST_PLAN*.md, which were written before any result was seen. No names were kept. */
const KIND: Record<string, string> = { m: 'Weddings', o: 'Public offices', wedding: 'Weddings', office: 'Public offices', award: 'Awards', child: 'First child' };
interface Counted { rule: string; holds: boolean; check: { seen: number; chance: number } }
const Counts = ({ title, people, rows, seen }: { title: string; people: number; rows: Counted[]; seen: string }) => <div><h3>{title}</h3><p className="muted small">People: {people.toLocaleString('en-IN')}</p><div className="scroll" tabIndex={0} role="region" aria-label={title}><table><thead><tr>{['Rule', seen, 'Expected by chance', 'In words'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.rule}><th scope="row">{r.rule}</th><td>{r.check.seen}%</td><td>{r.check.chance}%</td><td>{r.holds ? 'Held in both parts' : 'No effect found'}</td></tr>)}</tbody></table></div></div>;
const Verdict = ({ rows }: { rows: { holds: boolean }[] }) => { const held = rows.filter((r) => r.holds).length; return <p><b>{held === 0 ? 'No effect was found for any rule.' : `${held} of ${rows.length} rules held in both parts of the data.`}</b></p>; };
export function PublicTest() {
  const at = 'True at the event', timed = TIMED.timed.flatMap((k) => k.rows);
  return <Plate title="Tested on public records" kind="astronomy">
    <h3>Rules that use the birth time</h3><p>Do the rising sign, houses and dashas point at real event dates more often than chance? Astra checked all its methods on people whose birth time was recorded.</p>
    <Verdict rows={timed} /><details><summary>See the numbers, with birth time</summary>{TIMED.timed.map((k) => <Counts key={k.kind} title={KIND[k.kind]} people={k.people} rows={k.rows} seen={at} />)}</details>
    <h3>Rules that use only the birth date</h3><p>Do rules that need only a birth date point at real event dates more often than chance? Astra checked this on dated weddings and public offices from Wikidata.</p>
    <Verdict rows={PUBLIC.flatMap((k) => k.rows)} /><details><summary>See the numbers, birth date only</summary>{PUBLIC.map((k) => <Counts key={k.kind} title={KIND[k.kind]} people={k.people} rows={k.rows} seen={at} />)}</details>
    <h3>Profession in the birth chart</h3><p>Does the planet a tradition gives to a profession stand out in the charts of people who had it?</p>
    <p><b>No Vedic rule did better than chance.</b> One Western claim held: Saturn just risen or at its highest for scientists and physicians. The claim was first made from mostly these same records, so this is not separate proof.</p>
    <details><summary>See the numbers, profession</summary><Counts title="Professions" people={TIMED.natal.people} rows={TIMED.natal.rows} seen="True for this group" /></details>
    <p>So read the dates in Astra as what a tradition says, not as a forecast that has been shown to work. Do not base a big decision on them.</p>
    <p className="muted small">The tables show the second part, kept aside until the end. The plans were fixed before the results were seen. These are well-known people only. Effects smaller than about 5 in 100 could be missed, and for weddings about 9 in 100. Money, home, travel and learning were not tested. An astrologer’s own judgement of a whole chart was not tested. Birth times: Open Gauquelin Database, CC BY-SA 4.0. Events: Wikidata.</p></Plate>;
}
function Rows({ t, label }: { t: Tested; label: string }) {
  return <div className="scroll" tabIndex={0} role="region" aria-label={label}><table><thead><tr>{['Method', 'Events', 'Pointed at them', 'Expected by chance', 'In words'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{t.rows.map((r) => <tr key={r.id}><th scope="row">{r.name}</th><td>{r.n}</td><td>{r.hits}</td><td>{r.expected.toFixed(1)}</td><td>{word(r)}</td></tr>)}</tbody></table></div>;
}
type Run = { at: 'idle' } | { at: 'going'; done: number } | { at: 'done'; test: Tested; pick: Picked; key: string } | { at: 'failed' };
/** Tests the past and, from the same events, whether a smaller set of methods has earned its place. */
function Past() {
  const { engine, natal, book, profile, dayStart, today, put, date } = useApp(), past = pastEvents(book, profile.place.zone), end = dayStart(today), off = methodsOff(book), range = testRange(natal, past, end), used = range ? past.filter((x) => x.ms >= range.from && x.ms < range.to) : [], [run, setRun] = useState<Run>({ at: 'idle' }), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const key = JSON.stringify([natal.ms, natal.asc, engine.settings, past, off, end]); useEffect(() => () => clearTimeout(timer.current), []);
  const stop = () => { clearTimeout(timer.current); setRun({ at: 'idle' }); };
  /** Every subject and range is worked out in its own step and kept, so the page can answer in between. */
  const start = () => {
    if (!range) return; const c = ctx(engine, natal), s = [...used].sort((a, b) => a.ms - b.ms), k = Math.floor(s.length * TEST.early), mid = s[k]?.ms ?? range.to, jobs = [[s, range.from, range.to], [s.slice(0, k), range.from, mid], [s.slice(k), mid, range.to]] as const, steps = jobs.flatMap(([list, a, b]) => (b > a ? [...new Set(list.map((x) => x.topic))].map((t) => () => { ask(c, t, a, b); }) : [])); let i = 0;
    const step = () => { try { if (i < steps.length) { steps[i++](); setRun({ at: 'going', done: i / (steps.length + 1) }); timer.current = setTimeout(step, 0); } else setRun({ at: 'done', key, test: backtest(c, past, range.from, range.to, off), pick: choose(c, past, range.from, range.to) }); } catch { setRun({ at: 'failed' }); } }; setRun({ at: 'going', done: 0 }); timer.current = setTimeout(step, 0);
  };
  const d = run.at === 'done' && run.key === key ? run : null, kept = d ? METHODS.filter((m) => !d.pick.off.includes(m.id)) : [];
  return <><Plate title="Your past, tested" kind="tradition" id="past"><p>For each event, Astra asks each method one thing: did it point at the right subject on that day? Then it counts how often it would do so on random days.</p>
    {range && <p className="muted">{`${used.length} events count, from ${date(range.from)} to ${date(range.to)}.`}</p>}{past.length > used.length && <p className="muted small">Events before the age of 12 or in the future are left out.</p>}
    {run.at === 'going' ? <div role="status"><Bar share={run.done} label="Testing" /><div className="row"><span>Testing the methods.</span><Button onClick={stop}>Stop</Button></div></div> : <div className="row"><Button look="solid" disabled={used.length < TEST.minimum} onClick={start}>Test my past</Button></div>}
    {used.length < TEST.minimum && <p>This needs at least {TEST.minimum} dated events in the past. You have {used.length}.</p>}{run.at === 'failed' && <StateNote state="failed" title="The test stopped">Nothing was changed.</StateNote>}
    {d && <><Rows t={d.test} label="Past events by method" /><p>{d.test.rows.some((r) => r.holds) ? 'At least one method did better than chance here. One life is a small sample, so treat it as a hint.' : 'No method did better than chance on your events. That is a real result, not an error.'}</p><p className="muted small">Methods that share one clock, such as Vimshottari and KP, are not two proofs. The limit is stricter when more methods are tried.</p></>}
    <p className="muted small">If you used these events to find your birth time, this test proves nothing. Use other events here.</p></Plate>
    <Plate title="Which methods to use" kind="record" id="choose"><p>All methods stay side by side unless some do better on your earlier events and again on your later ones.</p>
      {d ? <><h3>{d.pick.state === 'few' ? 'Not enough events to choose' : d.pick.state === 'keep' ? 'Keep them all' : 'A smaller set did better'}</h3><p>{d.pick.why}</p>{d.pick.state !== 'few' && <details><summary>Both halves</summary><h4>Earlier events</h4><Rows t={d.pick.early} label="Earlier events" /><h4>Later events</h4><Rows t={d.pick.late} label="Later events" /></details>}
        {d.pick.state === 'change' && <><p>{kept.map((m, i) => <span key={m.id}>{i > 0 && ', '}<span>{m.name}</span></span>)}</p>{new Set(kept.map((m) => m.family)).size < 2 && <p>With only one clock left, Astra will give no dates, because two must meet.</p>}<div className="row"><Button look="solid" onClick={() => put('model', { off: d.pick.off, why: d.pick.why, events: used.length, rules: RULES_VERSION, test: TEST.version }, { day: today })}>Use this set</Button></div></>}</> : <p className="muted">Test your past first. Then this answers by itself.</p>}</Plate></>;
}
function Switches() {
  const { book, put, today, date } = useApp(), off = methodsOff(book), all = [...useAll('model')].reverse(), save = (next: string[], why: string) => put('model', { off: next, why, events: 0, rules: RULES_VERSION, test: TEST.version }, { day: today });
  return <Plate title="Methods on and off" kind="record" id="switches"><p>A method you switch off stays silent on every page. Dates locked before stay as they were.</p>
    {METHODS.map((m) => <Switch key={m.id} label={m.name} note={m.tradition} checked={!off.includes(m.id)} onChange={(on) => save(on ? off.filter((x) => x !== m.id) : [...off, m.id], 'Changed by hand')} />)}
    {all.length > 0 && <details><summary>Earlier choices</summary><ul className="cards">{all.map((x, i) => <li key={x.id} className="entry"><div className="entry-head"><span><b>{date(x.at)}</b><small>{x.data.off.length ? <><span>Off:</span>{' '}{x.data.off.map((id, k) => <span key={id}>{k > 0 && ', '}<span>{name(id)}</span></span>)}</> : 'All on'}</small></span>{i === 0 ? <span className="muted">In use</span> : <Button look="quiet" onClick={() => save(x.data.off, 'Went back to an earlier choice')}>Go back to this<span className="sr">, {date(x.at)}</span></Button>}</div><p className="muted small">{x.data.why}</p></li>)}</ul>{off.length > 0 && <div className="row"><Button onClick={() => save([], 'Changed by hand')}>Switch all on</Button></div>}</details>}</Plate>;
}
const WORD: [Answer, string][] = [['happened', 'It happened'], ['partly', 'Partly'], ['no', 'It did not'], ['unclear', 'Cannot tell'], ['irrelevant', 'No longer matters']];
function Locked() {
  const { put, remove, today, date } = useApp(), [by, setBy] = useState<By>('topic'), claims = useAll('claim'), verdicts = useAll('verdict'), said = new Map(verdicts.map((v) => [v.data.forecast, v.data.answer])), ended = claims.filter((c) => c.data.end < today), wait = ended.filter((c) => !said.has(c.id)), closed = ended.filter((c) => said.has(c.id)).reverse(), rows = tally(claims, said, today, by), sum = tally(claims, said, today, 'topic').reduce((a, t) => ({ yes: a.yes + t.happened, n: a.n + t.happened + t.partly + t.no }), { yes: 0, n: 0 }), cal = calibration(guesses(claims, said, today));
  if (!claims.length) return <Plate title="Locked dates" kind="record" id="locked"><StateNote state="empty" title="Nothing locked yet" action={<Link href="/astrologer">Your astrologer</Link>}>Lock a set of dates there. When they pass, you say here what happened.</StateNote></Plate>;
  return <><Plate title="Locked dates" kind="record" id="locked"><Stat items={[['Locked', claims.length], ['Not yet due', claims.length - ended.length], ['Waiting for your answer', wait.length], ['Answered', closed.length]]} />
    {wait.length > 0 && <><h3>What happened?</h3><p>Answer by the test, not by the feeling. A “no” is worth as much as a “yes”.</p><ul className="cards">{wait.map((c) => <li key={c.id} className="entry"><b>{eventName(c)}</b><small>{date(c.data.start)} to {date(c.data.end)}</small><div className="chips" role="group" aria-label="What happened">{WORD.map(([k, w]) => <button key={k} type="button" onClick={() => put('verdict', { forecast: c.id, answer: k }, { day: today })}>{w}<span className="sr">, <span>{eventName(c)}</span></span></button>)}</div></li>)}</ul></>}
    {closed.length > 0 && <details><summary>Your answers</summary><ul className="cards">{closed.map((c) => <li key={c.id} className="entry"><div className="entry-head"><span><b>{eventName(c)}</b><small>{date(c.data.start)} to {date(c.data.end)}</small></span><span className="row"><span>{WORD.find((w) => w[0] === said.get(c.id))?.[1] ?? 'Skip'}</span><Button look="quiet" onClick={() => remove(verdicts.filter((v) => v.data.forecast === c.id).map((v) => v.id))}>Change<span className="sr">, <span>{eventName(c)}</span></span></Button></span></div></li>)}</ul></details>}</Plate>
    {rows.length > 0 && <Plate title="What came true" kind="record" id="came"><Choice label="Count by" value={by} onChange={setBy} options={[{ value: 'topic', text: 'Subject' }, { value: 'method', text: 'Method' }, { value: 'ahead', text: 'How far ahead' }]} />
      <div className="scroll" tabIndex={0} role="region" aria-label="Counts of locked dates"><table><thead><tr>{['Group', 'Happened', 'Partly', 'Did not', 'Set aside', 'Not answered', 'Time covered, of 100'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((t) => <tr key={t.key}><th scope="row">{t.name}</th><td>{t.happened}</td><td>{t.partly}</td><td>{t.no}</td><td>{t.aside}</td><td>{t.open}</td><td>{of100(t.share)}</td></tr>)}</tbody></table></div>
      <p className="muted small">The last column says how much of the searched time the dates covered. An event that falls on a random day lands inside them that often. The same event locked twice for overlapping dates counts once.</p>
      {sum.n < 20 ? <p>{`${sum.n} clear answers so far. Below 20, no share is given, because it would mean little.`}</p> : <p>{`${sum.yes} of ${sum.n} happened. The true share could lie anywhere from ${of100(interval(sum.yes, sum.n)[0])} to ${of100(interval(sum.yes, sum.n)[1])} of 100.`}</p>}</Plate>}
    {cal && <Plate title="Your own guesses" kind="record" id="guesses"><p>When you locked the dates, you said how likely the event was. This compares your numbers with what came.</p><Stat items={[['Guesses closed', cal.n], ['Brier score', cal.brier.toFixed(2)], ['Always guessing your average', cal.base.toFixed(2)], ['Log loss', cal.loss.toFixed(2)]]} /><p className="muted small">Lower is better for all three. If your score is not below the average line, your guesses add nothing yet. “Partly” counts as no here.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Guesses beside results"><table><thead><tr>{['You said, of 100', 'Guesses', 'Came true, of 100'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{cal.bins.filter((b) => b.n).map((b) => <tr key={b.lo}><th scope="row">{`${of100(b.lo)} to ${of100(b.lo + 0.2)}`}</th><td>{b.n}</td><td>{of100(b.came!)}</td></tr>)}</tbody></table></div>{cal.n < 20 && <p>With fewer than 20 guesses, these numbers can swing a lot.</p>}</Plate>}</>;
}
export function ProofPage() {
  return <div className="page"><h1>Does it work?</h1><Scene name="proof" /><p className="lead">Astra tests itself here. Hits stand beside what luck alone would give, and misses are never hidden.</p>
    <Locked /><Past /><Switches /><PublicTest /><EventList /></div>;
}
