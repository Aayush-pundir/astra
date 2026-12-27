import { expect, it } from 'vitest';
import { spread } from '@/components/Round';
import { aspects, createEngine } from '@/engine/vedic';
import { astronomy } from '@/engine/astronomy';
import { DEFAULTS } from '@/engine/types';
import SKY from '@/lib/stars.json';
const e = createEngine(astronomy(), DEFAULTS), J = { name: 'Jaipur', lat: 26.91, lon: 75.79, zone: 'Asia/Kolkata' }, n = e.natal({ name: '', date: '1990-01-01', time: '10:00', certainty: 'exact', place: J });
it('the reasons shown for each area add up to its score', () => { const soft = (x: number) => Math.max(5, Math.min(97, Math.round(50 + 47 * Math.tanh((x - 50) / 47)))); for (let d = 1; d <= 28; d++) { const r = e.reading(n, `2026-12-${String(d).padStart(2, '0')}`, J), base = 52 + r.factors.reduce((a, f) => a + f.pts, 0); for (const k of Object.keys(r.areas) as (keyof typeof r.areas)[]) expect(soft(r.areaWhy[k].reduce((a, w) => a + w.pts, base))).toBe(r.areas[k]); } });
it('aspects follow BPHS 26: all see the 7th, Mars 4 and 8, Jupiter 5 and 9, Saturn 3 and 10, nodes none', () => { const at = (id: string) => [...Array(12)].flatMap((_, s) => aspects([{ id, sign: 0 }, { id: 'Sun2', sign: s }]).filter((a) => a.from === id).map((a) => a.house)).sort((a, b) => a - b); expect(at('Sun')).toEqual([7]); expect(at('Mars')).toEqual([4, 7, 8]); expect(at('Jupiter')).toEqual([5, 7, 9]); expect(at('Saturn')).toEqual([3, 7, 10]); expect(at('Rahu')).toEqual([]); });
it('labels on the wheel never overlap, also across 0 degrees', () => { for (const l of [[1, 2, 3, 359, 358, 357, 0, 1, 2], [10, 11], [100, 100, 100, 100, 100, 100, 100, 100, 100]]) { const s = spread(l.map((lon, i) => ({ id: String(i), sign: 0, lon })), 10), a = s.map((x) => ((x.at % 360) + 360) % 360).sort((x, y) => x - y); a.forEach((x, i) => expect(((a[(i + 1) % a.length] - x + 360) % 360) || 360).toBeGreaterThan(9.5)); } });
it('star places agree with published ecliptic positions', () => { // J2000 ecliptic longitude and latitude, derived from the Hipparcos places of three bright stars near the ecliptic
  const star = (i: number) => SKY.figures[i].star!; expect(star(4)[0]).toBe('Regulus'); expect(star(4)[1]).toBeCloseTo(149.83, 1); expect(star(4)[2]).toBeCloseTo(0.46, 1); expect(star(5)[0]).toBe('Spica'); expect(star(5)[1]).toBeCloseTo(203.84, 1); expect(star(5)[2]).toBeCloseTo(-2.05, 1); expect(star(7)[1]).toBeCloseTo(249.76, 1); });
