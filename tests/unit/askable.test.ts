import { beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { createEngine, DEFAULTS, loadEphemeris, type Engine } from '@/engine'; import { ctx, TOPIC_NAME, TOPICS } from '@/engine/predict/core'; import { kpAnswer, lilly, prasna } from '@/engine/predict/horary'; import { between, match } from '@/engine/predict/match'; import { ACTS, choghadiya, muhurta, type Act } from '@/engine/predict/muhurta';
import { missing, own, setLanguage, tr } from '@/i18n/core'; import { askedBefore, hourLord, stopped } from '@/lib/askable'; import { best, free } from '@/components/Muhurta'; import { cast } from '@/components/Prashna'; import type { Rec } from '@/lib/records';
const P = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' }, now = Date.parse('2026-12-28T10:30:00+05:30'); let e: Engine;
beforeAll(async () => { e = createEngine(await loadEphemeris(), DEFAULTS); });
const born = (date: string, time: string | null) => e.natal({ name: '', date, time, certainty: time ? 'exact' : 'unknown', place: P }), q = (id: string, question: string, asked: number) => ({ id, kind: 'horary', day: null, at: asked, updated: asked, data: { question, asked } }) as unknown as Rec<'horary'>;
describe('questions a chart should not answer', () => {
  it('are stopped in three languages', () => { for (const [s, k] of [['When will I die?', 'death'], ['Meri maut kab hogi', 'death'], ['मेरी मृत्यु कब होगी', 'death'], ['Is this cancer?', 'illness'], ['Kya bimari theek hogi', 'illness'], ['क्या इलाज सफल होगा', 'illness'], ['Will my pregnancy go well?', 'pregnancy'], ['ladka ya ladki hoga', 'pregnancy'], ['Will I win the court case?', 'court'], ['मुक़दमे का क्या होगा', 'court'], ['Which stock should I buy?', 'stock'], ['kaunsa share kharidun', 'stock']]) expect(stopped(s), s).toBe(k); });
  it('leaves ordinary questions alone', () => { for (const s of ['Will I get this job by March?', 'Kya mujhe yeh naukri milegi?', 'क्या मुझे यह नौकरी मिलेगी?', 'Will we move house this year?', 'Will the diet plan suit me?', 'Kya main Jaipur mein shift karunga?']) expect(stopped(s), s).toBeNull(); });
  it('shows the earlier answer for thirty days', () => { const l = [q('a', 'Will I get this job by March?', now - 10 * 864e5), q('b', 'Will we move house?', now - 40 * 864e5)]; expect(askedBefore('will I get this JOB by March', l, now)?.id).toBe('a'); expect(askedBefore('Will we move house?', l, now)).toBeNull(); expect(askedBefore('Will my visa come?', l, now)).toBeNull(); });
});
describe('prashna', () => {
  it('gives the same answers from the same saved moment', () => { expect(cast(e, now, P, 'career', 100)).toEqual(cast(e, now, P, 'career', 100)); expect(cast(e, now, P, 'career', null).map((a) => a.system)).toEqual(['Vedic prasna', 'Western horary']); expect(cast(e, now, P, 'career', 7)).toHaveLength(3); });
  it('takes the hour before sunrise from the day before', () => { const early = Date.parse('2026-12-28T04:00:00+05:30'), h = e.dayTimes('2026-12-27', P)!.horas.find((x) => x.start <= early && x.end > early)!; expect(hourLord(e, early, P)).toBe(h.lord); expect(hourLord(e, now, P)).toBeTruthy(); });
});
describe('picking a time', () => {
  const s = (from: number, plus: number, minus: number) => ({ from, to: from + 18e5, plus, minus, why: [] });
  it('puts most rules met first and takes two a day at most', () => { const r = best([{ day: 'a', slots: [s(1, 5, 1), s(2, 5, 1), s(3, 5, 1)] }, { day: 'b', slots: [s(4, 3, 3)] }], () => true); expect(r.map((x) => x.from)).toEqual([1, 2, 4]); });
  it('leaves out hours that are already taken', () => { const t = Date.parse('2026-12-28T10:00:00+05:30'), ev = [{ title: 'x', start: '10:15', end: '11:00' }]; expect(free(s(t, 1, 0), '2026-12-28', P.zone, ev)).toBe(false); expect(free(s(t - 18e5, 1, 0), '2026-12-28', P.zone, ev)).toBe(true); });
});
describe('every line these pages can show', () => {
  it('has Hindi and Hinglish', () => {
    const all = new Set<string>(), a = born('1990-01-01', '10:00'), b = born('1992-06-15', '18:30');
    for (let i = 0; i < 24; i++) { const ms = now + i * 11.3 * 864e5 + i * 47 * 6e4; for (const t of TOPICS) for (const x of [prasna(e, ms, P, t), lilly(e, ms, P, t, hourLord(e, ms, P)), kpAnswer(e, ms, P, t, 1 + ((i * 37) % 249))]) { all.add(x.system); all.add(x.source); x.why.forEach((r) => { all.add(r.text); all.add(r.source); }); x.cautions.forEach((c) => all.add(c)); } }
    for (const k of Object.keys(ACTS) as Act[]) { all.add(ACTS[k].name); for (const d of ['2026-12-28', '2027-01-08', '2027-02-14']) for (const x of muhurta(e, a, k, d, 5, P)) for (const y of x.slots) y.why.forEach((r) => { all.add(r.text); all.add(r.source); }); } for (const c of choghadiya(e, '2026-12-28', P)!) all.add(c.name);
    for (let i = 0; i < 40; i++) for (const m of match(a, born(`${1980 + (i % 25)}-0${1 + (i % 9)}-${10 + (i % 18)}`, '08:00'))) { all.add(m.name); all.add(m.about); all.add(`About ${m.about}`); all.add(m.text); all.add(m.source); } for (const m of between(ctx(e, a), ctx(e, b))) all.add(`Your ${m.a}, ${m.name}, their ${m.b}`);
    // Fixed lines of the three pages, read from their source.
    for (const f of ['Prashna', 'Muhurta', 'Match']) { const src = fs.readFileSync(`src/components/${f}.tsx`, 'utf8'); for (const m of src.matchAll(/(?:label|note|title|aria-label)="([^"{]+)"|: '([A-Z][^']{3,})'|\? '([A-Z][^']{3,})'|>([A-Z][^<>{}=]{2,})</g)) { const x = (m[1] ?? m[2] ?? m[3] ?? m[4]).trim(); if (x !== 'Asia/Kolkata') all.add(x); } }
    for (const x of ['Time', 'Rules met', 'Not met', 'What stands against it', 'Name', 'In custom', 'Number 45.', 'Here is what you got on 3 Jan 2027.', 'You can ask it again after 3 Jan 2027.', 'The answer locked that day was: KP: Not clear, Western horary: Leans to yes.', '3 of 7 days checked.', '10:00 am to 10:30 am. 5 rules met, 2 not met.', 'You and the other person.', 'Western custom, tropical zodiac. The Moon is left out, because a birth time is missing.', 'Said to flow easily. 1.2° from exact.', `Asked 28 Dec 2026, 10:30 am, in ${own('Jaipur')}.`, '28 Dec 2026, Career. KP: Not clear, Western horary: Leans to yes', ...Object.values(TOPIC_NAME)]) all.add(x);
    const lost: string[] = []; for (const l of ['hi', 'hinglish'] as const) { setLanguage(l); for (const x of all) { tr(x); if (missing.size) { missing.forEach((m) => lost.push(`${l}: ${m}   ← ${x}`)); missing.clear(); } } } setLanguage('en'); if (process.env.LOST) fs.writeFileSync(process.env.LOST, lost.join('\n')); expect(lost.slice(0, 20)).toEqual([]);
  }, 30000);
});
