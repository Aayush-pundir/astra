'use client';
import { Scene } from '@/components/Scene';
import { useState } from 'react';
import { Speak } from '@/components/Notes';
import { Choice, Plate } from '@/components/ui';
import { LORDS } from '@/engine/rules';
import { useApp } from '@/lib/app';
import { ordinal } from '@/lib/astro';
import { PASSAGES } from '@/lib/ai';
import { TERMS, fold } from '@/lib/lang';
import { SOURCES } from '@/lib/sources';
/** Places where the texts or schools do not agree. Shown, never settled silently. */
export const DISPUTES: [string, string, string, string][] = [
  ['Is Mars in the 2nd house a Mangal dosha?', 'Some schools count houses 1, 4, 7, 8 and 12.', 'Others add the 2nd.', 'Astra uses the first list and says so. Neither was found in a text we read.'],
  ['How many movable karakas?', 'BPHS 32, v1-2 lists seven, from the Sun to Saturn.', 'The same verses note that some add Rahu and use eight.', 'Astra shows seven.'],
  ['How long is a dasha year?', 'Many programs use 365.25 days.', 'Others use 360, or the exact solar year.', 'You can choose in Settings. Dates can move by months over a life.'],
  ['Which ayanamsa?', 'Lahiri is the official one in India.', 'Raman and KP give slightly different signs near an edge.', 'Lahiri unless you change it. KP always uses its own.'],
  ['Where are Rahu and Ketu strong?', 'Schools name different signs.', 'BPHS 3, v49-50, as read here, gives exaltation only for the seven planets.', 'Astra gives no strength for the two.'],
  ['Is the age of BPHS known?', 'Tradition treats it as very old.', 'Scholars dispute its date, and there is no critical edition.', 'Every line is shown as tradition, with its verse.'],
];
const TESTED: [string, string, string][] = [['Planet positions', 'NASA JPL, 223 dates, 1900 to 2100', 'Largest difference 0.49 arcseconds'], ['Second calculation library', 'Astronomy Engine', 'Within 20.2 arcseconds'], ['Lahiri ayanamsa', 'Official value for 21 March 1956', 'Within 1 arcsecond'], ['Daily rules', 'Earlier app, 144 days', 'All the same'], ['Planet friendships', 'Usual printed table', 'All 42 pairs the same'], ['Panchang end times', 'Rashtriya Panchang', 'Not checked yet'], ['KP sub lords', 'A second KP program', 'Not checked yet'], ['Predictions coming true', 'Your own locked readings', 'See Patterns and Forecast check']];
export function LibraryPage() {
  const { prefs } = useApp(), [tab, setTab] = useState<'words' | 'rules' | 'argue' | 'tests' | 'sources'>('words'), [q, setQ] = useState(''), f = fold(q.trim()), hit = (s: string) => !f || fold(s).includes(f), terms = TERMS.filter((t) => hit([t.sanskrit, t.deva, t.en, ...Object.values(t.simple)].join(' '))), rules = [...LORDS.flatMap((r, i) => r.map((p, j) => ({ k: p.source, t: `Lord of the ${ordinal(i + 1)} house in the ${ordinal(j + 1)}: ${p.text}.${p.soft ? ' Softened from a harsher line.' : ''}` }))), ...[...PASSAGES.values()].map((p) => ({ k: p.source, t: p.text }))].filter((r) => hit(`${r.t} ${r.k}`)), src = SOURCES.filter((s) => hit(`${s.title} ${s.type}`));
  return <div className="page"><h1>Library</h1><Scene name="search" /><p className="lead">What the words mean, which rules are used, where they were read, and what is still not known.</p><Choice hideLabel label="Section" value={tab} onChange={setTab} options={[{ value: 'words', text: 'Words' }, { value: 'rules', text: 'Rules' }, { value: 'argue', text: 'Disagreements' }, { value: 'tests', text: 'Accuracy' }, { value: 'sources', text: 'Sources' }]} />
    {['words', 'rules', 'sources'].includes(tab) && <div className="lib-find"><label className="field" htmlFor="lib-q">Search<input id="lib-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>{tab === 'words' && <Speak onText={setQ} />}</div>}
    {tab === 'words' && <Plate title="Words" kind="tradition"><dl className="defs">{terms.map((t) => <div key={t.id}><dt>{prefs.terms === 'traditional' ? t.sanskrit : t.en} <span lang="hi">{t.deva}</span></dt><dd>{prefs.terms === 'traditional' ? t.en : t.sanskrit}. {t.simple[prefs.lang]}</dd></div>)}</dl>{!terms.length && <p>No word matches.</p>}</Plate>}
    {tab === 'rules' && <Plate title="Rules" kind="tradition"><p>{rules.length} rules, in our own short words. Each names its verse.</p><ul className="entries">{rules.slice(0, 60).map((r) => <li key={r.k + r.t}><span>{r.t}<small>{r.k}</small></span></li>)}</ul>{rules.length > 60 && <p className="muted">Search to see the other {rules.length - 60}.</p>}</Plate>}
    {tab === 'argue' && <Plate title="Where they disagree"><dl className="defs">{DISPUTES.map(([a, b, c, d]) => <div key={a}><dt>{a}</dt><dd>{b} {c} <b>Here:</b> {d}</dd></div>)}</dl></Plate>}
    {tab === 'tests' && <Plate title="What has been checked" kind="astronomy"><div className="scroll" tabIndex={0} role="region" aria-label="Checks"><table><thead><tr><th scope="col">What</th><th scope="col">Against</th><th scope="col">Result</th></tr></thead><tbody>{TESTED.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div><p>This is accuracy about the sky and about following a written rule. Controlled studies have not shown that astrology predicts events.</p></Plate>}
    {tab === 'sources' && <Plate title="Sources"><p>{src.length} sources. No astrology book was read from cover to cover, and Astra does not claim to rest on a thousand books.</p><ul className="entries">{src.map((s) => <li key={s.id}><span><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a><small>{s.type}. {s.read}</small></span></li>)}</ul></Plate>}</div>;
}
