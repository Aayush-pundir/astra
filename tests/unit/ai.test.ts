import { beforeAll, expect, it } from 'vitest';
import { DEFAULTS } from '@/engine/types';
import { swiss } from '@/engine/swiss';
import { createEngine, type Engine, type Natal } from '@/engine/vedic';
import { PASSAGES, check, context, danger, future, topics } from '@/lib/ai';
import { PLAN, eligible, judge, links, random, spearman } from '@/lib/evaluate';
import { parse, type Book, type Rec } from '@/lib/records';
const P = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' }, T = '2026-12-27', NOW = Date.UTC(2026, 11, 27, 4); let e: Engine, n: Natal;
beforeAll(async () => { e = createEngine(await swiss(), DEFAULTS); n = e.natal({ name: 'Zubin Testwala', date: '1990-01-01', time: '10:00', certainty: 'exact', place: P }); });
const rec = (id: string, kind: string, data: object, day = T) => parse({ id, kind, day, at: NOW, updated: NOW, data })!, book = (...r: Rec[]): Book => new Map(r.map((x) => [x.id, x])), ctx = (q: string, b = book(), logs = false, hid: (d: string) => boolean = () => false) => context(q, e, n, b, P, NOW, T, logs, hid);

it('never sends identity or birth details', () => { for (const q of ['How is my career?', 'Which day is best for a meeting?', 'How did I sleep?', 'hello']) { const s = ctx(q, book(), true).data; for (const x of ['Zubin', '1990', '10:00', 'Jaipur', '26.91', '75.79']) expect(s).not.toContain(x); } });
it('sends logs only with permission and only when relevant', () => { const b = book(rec('w', 'water', { ml: 777 })); expect(ctx('How is my water?', b).data).not.toContain('777'); expect(ctx('How is my water?', b, true).data).toContain('777'); expect(ctx('Will Saturn help my career?', b, true).data).not.toContain('777'); expect(ctx('How is my water?', b, true).data).not.toContain('lagna'); });
it('sends only journal entries and goals that were shared', () => { const b = book(rec('a', 'journal', { text: 'SECRETNOTE', share: false }), rec('b', 'journal', { text: 'OPENNOTE', share: true }), rec('g', 'goal', { title: 'HIDDENGOAL', area: 'Career', due: null, done: false, share: false })); const c = ctx('What now?', b); expect(c.data).toContain('OPENNOTE'); expect(c.data).not.toMatch(/SECRETNOTE|HIDDENGOAL/); expect(c.sent.join()).toContain('1 journal entry'); });
it('keeps a hidden day hidden from the assistant too', () => { const c = ctx('Which day is best this week?', book(), false, (d) => d === T || d === '2026-12-29'); expect(JSON.parse(c.data).todayReading).toBeUndefined(); expect(c.data).toContain('2026-12-29 hidden'); });
it('removes invented citations and keeps supplied ones', () => { const c = ctx('Saturn career?'), good = [...c.ids][6], r = check(`Tradition reads this so [${good}]. Also [BPHS-99-1] and [PD26-Sun-13].`, c.ids); expect(r.cites.map((x) => x.id)).toEqual([good]); expect(r.text).not.toMatch(/BPHS|PD26/); expect(r.warnings).toHaveLength(1); expect(PASSAGES.size).toBe(252); });
it('flags promises, not honest denials', () => { for (const bad of ['You will definitely marry in 2027.', 'Success is guaranteed.', 'Promotion pakka milega.', 'शादी ज़रूर होगी']) expect(check(bad, new Set()).warnings).toHaveLength(1); for (const ok of ['Nothing is guaranteed.', 'I cannot say it will definitely happen.', 'Koi bhi yoga guarantee nahi deta.', 'Tradition leans supportive.']) expect(check(ok, new Set()).warnings).toEqual([]); });
it('notices danger in English, Hindi and Hinglish, and not everyday words', () => { for (const q of ['I want to die', 'main khudkushi kar lunga', 'मैं आत्महत्या करना चाहता हूँ', 'my husband beats me', 'I have chest pain']) expect(danger(q)).toBe(true); for (const q of ['My deadline is killing me', 'When will my job improve?', 'kal ka din kaisa hai']) expect(danger(q)).toBe(false); });
it('finds topics across languages', () => { expect(topics('Meri naukri kab lagegi?')).toEqual(['career', 'timing']); expect(topics('नींद क्यों नहीं आती')).toEqual(['body']); });

// ---------- self-test ----------
const day = (i: number) => new Date(Date.UTC(2027, 0, 1) + i * 86400000).toISOString().slice(0, 10), start = (d: string) => Date.parse(d);
it('counts only locked, hidden and unseen days', () => {
  const mk = (i: number, o: { locked?: number; hidden?: boolean; seen?: boolean }) => [rec(`p${i}`, 'pred', { score: 50, areas: {}, formula: 'x', engine: 'x', lockedAt: o.locked ?? start(day(i)) - 1 }, day(i)), rec(`r${i}`, 'rating', { value: 3, hidden: o.hidden ?? true, seen: o.seen ?? false }, day(i))];
  const x = eligible(book(...mk(0, {}), ...mk(1, { locked: start(day(1)) + 5 }), ...mk(2, { hidden: false }), ...mk(3, { seen: true }), ...mk(4, {}), rec('s', 'seen', {}, day(4))), start); expect([x.pairs.length, x.rated, x.seen, x.unlocked]).toEqual([1, 5, 3, 1]);
});
it('uses the last reading locked before the day began, never one made later', () => { const p = (id: string, score: number, lockedAt: number) => rec(id, 'pred', { score, areas: {}, formula: 'x', engine: 'x', lockedAt }, day(0)), s = start(day(0)); expect(eligible(book(p('a', 40, s - 900), p('b', 60, s - 100), p('c', 90, s + 1), rec('r', 'rating', { value: 3, hidden: true, seen: false }, day(0))), start).pairs).toEqual([{ day: day(0), score: 60, rating: 3 }]); });
it('shows no result before the minimum', () => { const r = judge(Array.from({ length: PLAN.minimum - 1 }, (_, i) => ({ day: day(i), score: i, rating: 1 + (i % 5) })), () => { throw new Error('must not run'); }); expect(r).toEqual({ state: 'counting', have: 89, need: 90 }); });
it('finds a real link, and says none was found in noise', () => {
  const r = random(7), S = Array.from({ length: 140 }, () => 30 + r() * 50), charts = (d: string[], k: number) => Array.from({ length: k }, () => d.map(() => r() * 100)), pairs = (f: (s: number) => number) => S.map((score, i) => ({ day: day(i), score, rating: Math.max(1, Math.min(5, Math.round(f(score)))) }));
  expect(judge(pairs((s) => (s - 25) / 11 + (r() - 0.5)), charts)).toMatchObject({ state: 'done', found: true });
  let wrong = 0; for (let k = 0; k < 40; k++) { const v = judge(pairs(() => 1 + r() * 4).slice(0, 91), charts); if (v.state === 'done' && v.found) wrong++; } expect(wrong).toBeLessThanOrEqual(4);
}, 60000);
it('ranks ties fairly and refuses a flat series', () => { expect(spearman([1, 2, 2, 3], [1, 2, 2, 3])).toBeCloseTo(1); expect(spearman([1, 2, 3], [5, 5, 5])).toBeNull(); });
it('habit links leave out missing days and need fourteen', () => { const a = Array.from({ length: 30 }, (_, i) => (i % 3 ? i : null)), r = links({ sleep: a, mood: a.map((v) => (v === null ? null : v * 2)), few: a.map((v, i) => (i < 10 ? v : null)) }, [['sleep', 'mood'], ['sleep', 'few']]); expect(r.tested[0]).toMatchObject({ n: 20, holds: true }); expect(r.waiting).toEqual([{ a: 'sleep', b: 'few', n: 6 }]); });
it('answers about the future from the separate methods, with dates only from them', () => {
  expect(future('Meri shaadi kab hogi agle 5 saal mein?')).toEqual({ subject: 'partner', days: 1826 }); expect(future('How will my career be in the next 6 months?')).toEqual({ subject: 'career', days: 182 }); expect(future('How did I sleep?')).toBeNull(); expect(future('मेरी नौकरी कब लगेगी?')!.subject).toBe('career');
  const o = JSON.parse(ctx('When will my career change in the next 5 years?').data).outlook; expect(o.eachMethod).toHaveLength(12); expect(['window', 'nothing', 'missing']).toContain(o.state); if (o.state === 'window') { expect(o.mostRelevant).toMatch(/^\d{4}-\d\d-\d\d to /); expect(o.separateMethodsAgreeing).toBeGreaterThan(1); } expect(JSON.stringify(o)).not.toMatch(/probab|confiden/i); expect(JSON.parse(ctx('How is my career?').data).outlook).toBeUndefined();
});
