import { beforeAll, describe, expect, it } from 'vitest';
import { swiss } from '@/engine/swiss';
import { at } from '@/engine/time';
import { DAY, DEFAULTS, norm, type Birth, type Ephemeris } from '@/engine/types';
import { createEngine, type Engine } from '@/engine/vedic';
import { TOPICS } from '@/engine/predict/core';
import { chartAt, kpAnswer, lilly, meet, PARTS, prasna, risingAt, same } from '@/engine/predict/horary';
import { gana, match, nadi } from '@/engine/predict/match';
import { choghadiya, muhurta } from '@/engine/predict/muhurta';

const DELHI = { name: 'New Delhi', lat: 28.6356, lon: 77.2244, zone: 'Asia/Kolkata' }, NOW = Date.parse('2026-12-27T06:00:00Z');
let e: Engine; beforeAll(async () => { e = createEngine(await swiss(), DEFAULTS); });

describe('KP number', () => {
  it('cuts the sky into 249 parts that follow each other', () => { expect(PARTS).toHaveLength(249); expect(PARTS[0]).toMatchObject({ sign: 0, star: 'Ketu', sub: 'Ketu' }); expect(PARTS[0].to).toBeCloseTo((800 * 7) / 120 / 60, 9); /* 46'40" */ expect(PARTS[248].to).toBeCloseTo(360, 6); for (let i = 1; i < 249; i++) expect(PARTS[i].from).toBeCloseTo(PARTS[i - 1].to, 9); expect(PARTS.every((p) => Math.floor((p.from + p.to) / 60) === p.sign)).toBe(true); expect(PARTS.filter((p, i) => i > 0 && p.sub === PARTS[i - 1].sub && p.star === PARTS[i - 1].star)).toHaveLength(6); });
  it('finds the moment at which that degree truly rises, also far from the equator', () => { for (const lat of [0, 28.6, -45, 60, 65.5]) { const asc = (t: number) => norm(e.eph.ascendant(t, lat, 77) - e.eph.ayanamsa(t, 'krishnamurti')); for (const k of [1, 37, 90, 147, 200, 249]) { const goal = PARTS[k - 1].from, t = risingAt(asc, goal, NOW); expect(Math.abs(norm(asc(t) - goal + 180) - 180), `${lat} ${k}`).toBeLessThan(0.001); expect(t).toBeGreaterThanOrEqual(NOW); expect(t).toBeLessThan(NOW + DAY); } } });
  it('answers every subject the same way each time, and is silent where houses fail', () => { for (const t of TOPICS) { const a = kpAnswer(e, NOW, DELHI, t, 108); expect(['yes', 'no', 'unclear']).toContain(a.lean); expect(a.why.length).toBeGreaterThan(0); expect(kpAnswer(e, NOW, DELHI, t, 108)).toEqual(a); } expect(kpAnswer(e, NOW, { ...DELHI, lat: 70 }, 'career', 5).lean).toBe('unclear'); });
});

describe('meeting of two planets', () => {
  const line = (a: number, va: number, b: number, vb: number) => (g: string, t: number) => norm(g === 'a' ? a + (va * t) / DAY : b + (vb * t) / DAY);
  it('finds the first exact aspect, on either side', () => {
    const go = (a: number, va: number, b: number, vb: number, days = 40) => { const m = meet(line(a, va, b, vb), 'a', 'b', 0, days * DAY); return m && [m.deg, +(m.t / DAY).toFixed(3)]; };
    expect(go(10, 1, 15, 0)).toEqual([0, 5]); expect(go(355, 1, 5, 0)).toEqual([0, 10]); expect(go(0, 1, 70, 0)).toEqual([60, 10]); /* behind by 60 */ expect(go(50, 1, 0, 0)).toEqual([60, 10]); /* ahead by 60 */ expect(go(80, 1, 0, 0)).toEqual([90, 10]); expect(go(0, 1, 190, 0)).toEqual([180, 10]); expect(go(170, 1, 0, 0)).toEqual([180, 10]); expect(go(10, 1, 20, 1)).toBeNull(); expect(go(10, 1, 25, 0, 5)).toBeNull();
  });
  it('does not count a planet that turns back first', () => { const at = (g: string, t: number) => (g === 'a' ? 10 + 4 - ((t / DAY - 4) ** 2) / 4 : 15); expect(meet(at, 'a', 'b', 0, 10 * DAY)).toBeNull(); });
});

describe('Lilly, on a made-up sky', () => {
  type Seven = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn';
  /** Aries rises at 15 degrees, so Mars is the person and Venus (Libra) the partner. Each planet has a place and a daily speed. The others stand early in Aquarius, already passed. */
  const ask = (sky: Partial<Record<Seven, [number, number]>>) => { const rest: Record<string, [number, number]> = { Sun: [301, 0], Moon: [100, 0], Mercury: [301.5, 0], Venus: [200, 1], Mars: [20, 0.5], Jupiter: [302, 0], Saturn: [302.5, 0], ...sky }, eph = { ayanamsa: () => 0, ascendant: () => 15, placidus: () => Array.from({ length: 12 }, (_, i) => norm(15 + 30 * i)), body: (t: number, g: string) => { const [a, v] = rest[g] ?? [0, 0]; return { lon: norm(a + (v * t) / DAY), lat: 0, speed: v }; } } as unknown as Ephemeris; return lilly({ eph, settings: DEFAULTS } as unknown as Engine, 0, DELHI, 'partner', null); };
  const says = (a: ReturnType<typeof ask>, word: string) => a.why.some((w) => w.text.includes(word));
  it('conjunction, sextile and trine bring it about', () => { expect(ask({ Mars: [70, 0.5], Venus: [66, 1.2] }).lean).toBe('yes'); expect(ask({ Mars: [130, 0.5], Venus: [66, 1.2] }).lean).toBe('yes'); expect(ask({ Mars: [190, 0.5], Venus: [66, 1.2] }).lean).toBe('yes'); });
  it('a square needs dignity or mutual reception', () => { expect(ask({ Mars: [160, 0.5], Venus: [66, 1.2] }).lean).toBe('no'); const own = ask({ Mars: [280, 0.5], Venus: [186, 1.2] }); expect(own.lean).toBe('yes'); /* Mars exalted in Capricorn, Venus in Libra */ });
  it('an opposition needs each in the sign of the other, and carries a warning', () => { expect(ask({ Mars: [250, 0.5], Venus: [66, 1.2] }).lean).toBe('no'); const r = ask({ Mars: [40, 0.5], Venus: [216, 1.2] }); expect(r.lean).toBe('yes'); expect(says(r, 'regretted')).toBe(true); });
  it('another planet that comes first prevents it', () => { const r = ask({ Mars: [70, 0.5], Venus: [64, 1.2], Saturn: [67, 0] }); expect(r.lean).toBe('no'); expect(says(r, 'prohibition')).toBe(true); });
  it('a swift planet can carry the light between them', () => { const r = ask({ Mars: [70, 0.1], Venus: [85, 0.1], Moon: [73, 13], Sun: [40, 0], Mercury: [41, 0], Jupiter: [42, 0], Saturn: [43, 0] }); expect(says(r, 'translation')).toBe(false); /* Mars does not receive the Moon in Gemini */ const s = ask({ Mars: [10, 0.1], Venus: [25, 0.1], Moon: [13, 13], Sun: [40, 0], Mercury: [41, 0], Jupiter: [42, 0], Saturn: [43, 0] }); expect(says(s, 'translation')).toBe(true); expect(s.lean).toBe('yes'); });
  it('a slower planet can gather them when both receive it', () => { const r = ask({ Mars: [70, 0.5], Venus: [160, 0.5], Jupiter: [283, 0], Saturn: [195, 0] }); expect(says(r, 'collection')).toBe(false); const s = ask({ Mars: [70, 0.5], Venus: [134, 0.5], Saturn: [194, 0] }); expect(says(s, 'collection')).toBe(false); /* only Venus rules Libra, Mars has no dignity there */ });
  it('nothing between them means no', () => expect(ask({ Mars: [70, 0.1], Venus: [100, 0.1] }).lean).toBe('no'));
  it('warns when the question is early or the Moon meets nobody', () => { const r = ask({ Moon: [223, 13], Venus: [66, 1.2], Mars: [70, 0.5] }); expect(r.cautions.join()).toMatch(/Via Combusta/); expect(r.cautions.join()).toMatch(/void of course/); });
  it('runs on the real sky for every subject, repeats itself and stays honest', () => { for (let i = 0; i < 40; i++) { const t = NOW + i * 9.7 * 3600000, topic = TOPICS[i % 8], a = lilly(e, t, DELHI, topic, 'Sun'); expect(['yes', 'no', 'unclear']).toContain(a.lean); expect(JSON.stringify(a)).not.toMatch(/\bwill\b|guarante|\d ?%|undefined|NaN/i); if (i < 5) expect(lilly(e, t, DELHI, topic, 'Sun')).toEqual(a); } });
});

describe('prasna and repeated questions', () => {
  it('uses the sign rising at the question, not the birth chart', () => { const c = chartAt(e, NOW, DELHI); expect(c.ms).toBe(NOW); expect(Math.abs(norm(c.asc! - (e.eph.ascendant(NOW, DELHI.lat, DELHI.lon) - e.eph.ayanamsa(NOW, 'lahiri')) + 180) - 180)).toBeLessThan(1e-9); expect(prasna(e, NOW, DELHI, 'career').why.length).toBeGreaterThan(2); });
  it('knows the same question again, in both scripts', () => { expect(same('Will I get the new job?', 'will i get the NEW job')).toBe(true); expect(same('Will I get the new job?', 'Is my new job coming, will I get it')).toBe(true); expect(same('Will I get the new job?', 'Should we move to Pune this summer?')).toBe(false); expect(same('क्या मुझे नौकरी मिलेगी', 'मुझे नौकरी मिलेगी क्या?')).toBe(true); });
});

describe('picking a time', () => {
  it('matches a published choghadiya table for New Delhi, 27 December 2026', () => {
    // drikpanchang.com, read 27 December 2026: names and start times, day then night.
    const table = 'Udvega 07:12,Chara 08:30,Labha 09:47,Amrita 11:05,Kala 12:22,Shubha 13:40,Roga 14:57,Udvega 16:15,Shubha 17:32,Amrita 19:15,Chara 20:57,Roga 22:40,Kala 24:22,Labha 26:05,Udvega 27:48,Shubha 29:30'.split(','), got = choghadiya(e, '2026-12-27', DELHI)!, start = at('2026-12-27', '00:00', DELHI.zone);
    table.forEach((row, i) => { const [name, clock] = row.split(' '), [h, m] = clock.split(':').map(Number); expect(got[i].name, row).toBe(name); expect(Math.abs((got[i].from - start) / 60000 - h * 60 - m), row).toBeLessThan(2.5); });
  });
  it('starts each day and night with its own part', () => { const first = 'Udvega Amrita Roga Labha Shubha Chara Kala'.split(' '), night = 'Shubha Chara Kala Udvega Amrita Roga Labha'.split(' '); for (let d = 0; d < 7; d++) { const c = choghadiya(e, `2026-12-${27 + d > 31 ? 31 : 27 + d}`, DELHI)!, wd = new Date(`2026-12-${27 + d > 31 ? 31 : 27 + d}`).getUTCDay(); expect(c[0].name).toBe(first[wd]); expect(c[8].name).toBe(night[wd]); expect(c[7].name).toBe(c[0].name); expect(c[15].name).toBe(c[8].name); } });
  it('covers the hours asked for and shows both sides', () => { const out = muhurta(e, null, 'sign', '2026-12-28', 3, DELHI); expect(out).toHaveLength(3); for (const { slots } of out) { expect(slots.reduce((a, s) => a + s.to - s.from, 0)).toBe(12 * 3600000); for (const s of slots) { expect(s.plus + s.minus).toBe(s.why.length); expect(JSON.stringify(s)).not.toMatch(/\bwill\b|lucky|guarante|%/i); } } });
});

describe('two charts', () => {
  it('follows the common nadi and gana lists', () => { const of = (f: (s: number) => number, k: number) => [...Array(27).keys()].filter((s) => f(s) === k); expect(of(nadi, 0)).toEqual([0, 5, 6, 11, 12, 17, 18, 23, 24]); expect(of(gana, 0)).toEqual([0, 4, 6, 7, 12, 14, 16, 21, 26]); expect(of(gana, 1)).toEqual([1, 3, 5, 10, 11, 19, 20, 24, 25]); for (const k of [0, 1, 2]) expect(of(gana, k)).toHaveLength(9); });
  it('needs no birth time and gives no total', () => { const b = (date: string): Birth => ({ name: '', date, time: null, certainty: 'unknown', place: DELHI }), p = match(e.natal(b('1990-01-01')), e.natal(b('1992-07-15'))); expect(p.map((x) => x.name)).toHaveLength(6); expect(JSON.stringify(p)).not.toMatch(/36|%|\bscore\b/); });
});
