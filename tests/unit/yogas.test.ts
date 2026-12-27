import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { house } from '@/engine/analysis';
import { periodReasons } from '@/engine/predict/core';
import { pair, role } from '@/engine/predict/laghu';
import { apart, vigour } from '@/engine/predict/phala';
import { missing, setLanguage, tr } from '@/i18n/core';
import { random } from '@/lib/evaluate';
import { NINE, type Graha } from '@/engine/types';
import type { Natal } from '@/engine/vedic';
import { yogas } from '@/engine/yogas';
/** Hand-made charts. Signs are numbers from Aries, 0. Everything not named sits with the Moon, where it makes no yoga beside it. */
const chart = (asc: number | null, at: Partial<Record<Graha, number>>) => ({ asc: asc === null ? null : asc * 30 + 5, planets: Object.fromEntries(NINE.map((g) => [g, { id: g, sign: at[g] ?? at.Moon ?? 0, lon: (at[g] ?? at.Moon ?? 0) * 30 + 5 }])) }) as unknown as Natal;
const got = (asc: number | null, at: Partial<Record<Graha, number>>) => yogas(chart(asc, at)).map((x) => `${x.name}: ${x.result}`);
describe('yogas of the older books, worked by hand', () => {
  it('looks on both sides of the Moon, and leaves out the Sun and the nodes', () => {
    expect(got(null, { Jupiter: 1 })).toContain('Sunapha yoga: Present'); expect(got(null, { Jupiter: 11 })).toContain('Anapha yoga: Present'); expect(got(null, { Jupiter: 1, Mars: 11 })).toContain('Durudhura yoga: Present');
    expect(got(null, { Sun: 1, Rahu: 1, Ketu: 11 }).some((x) => /Sunapha|Anapha|Durudhura/.test(x))).toBe(false);
  });
  it('does not frighten when the Moon stands alone', () => { expect(got(null, {})).toContain('Kemadruma: Disputed'); const far = { Moon: 0, Sun: 4, Mars: 4, Mercury: 4, Jupiter: 4, Venus: 4, Saturn: 4 }; expect(got(null, far)).toContain('Kemadruma: Possible'); expect(yogas(chart(null, far))[0].about).toContain('not a verdict'); });
  it('looks on both sides of the Sun', () => { const s = (at: Partial<Record<Graha, number>>) => got(null, { Moon: 6, Sun: 0, ...at }).find((x) => /Vesi|Vasi|Ubhaya/.test(x)); expect([s({ Venus: 1 }), s({ Venus: 11 }), s({ Venus: 1, Mercury: 11 }), s({ Moon: 1, Mars: 5, Mercury: 5, Jupiter: 5, Venus: 5, Saturn: 5 })]).toEqual(['Vesi yoga: Present', 'Vasi yoga: Present', 'Ubhayachari yoga: Present', undefined]); });
  it('needs all three gentle planets for Adhi yoga', () => { const a = { Mercury: 5, Jupiter: 6, Venus: 7 }; expect(got(null, a)).toContain('Adhi yoga: Present'); expect(got(null, { ...a, Saturn: 6 })).toContain('Adhi yoga: Disputed'); expect(got(null, { ...a, Venus: 9 }).some((x) => x.startsWith('Adhi'))).toBe(false); });
  it('ties the 9th with the 10th, and the 2nd with the 11th', () => {
    expect(got(0, { Jupiter: 4, Saturn: 4 })).toContain('Raja yoga of the 9th and 10th: Present'); expect(got(0, { Jupiter: 4, Saturn: 5 })).not.toContain('Raja yoga of the 9th and 10th: Present'); expect(got(1, { Moon: 0 })).not.toContain('Raja yoga of the 9th and 10th: Present'); // Saturn rules both
    expect(got(0, { Venus: 10, Saturn: 1 })).toContain('Dhana yoga of the 2nd and 11th: Present'); expect(got(0, { Venus: 3, Saturn: 6 })).toContain('Dhana yoga of the 2nd and 11th: Present'); expect(got(0, { Venus: 5, Saturn: 6 })).not.toContain('Dhana yoga of the 2nd and 11th: Present'); expect(got(null, { Venus: 10, Saturn: 1 }).some((x) => x.startsWith('Dhana'))).toBe(false);
  });
  it('has Hindi and Hinglish for every line of the book rules, over many charts', () => {
    const all = new Set<string>(), r = random(7), add = (x: { text: string; source: string }[]) => x.forEach((y) => { all.add(y.text); all.add(y.source); });
    for (let i = 0; i < 150; i++) { const n = { asc: r() * 360, sav: null, planets: Object.fromEntries(NINE.map((g) => { const lon = r() * 360; return [g, { id: g, sign: Math.floor(lon / 30), lon, retro: r() < 0.3 }]; })) } as unknown as Natal; for (const y of yogas(n)) { all.add(y.name); all.add(y.result); all.add(y.about); all.add(y.source); } for (const g of NINE) { add(periodReasons(n, g)); add(role(n, g)!.why); add(vigour(n, g)); for (const q of NINE) { add(pair(n, g, q)); add(apart(n, g, q)); } } for (let h = 1; h <= 12; h++) add(house(n, h)!.reasons); }
    const lost: string[] = []; for (const l of ['hi', 'hinglish'] as const) { setLanguage(l); for (const x of all) { tr(x); if (missing.size) { missing.forEach((m) => lost.push(`${l}: ${m}   <- ${x}`)); missing.clear(); } } } setLanguage('en'); expect(all.size).toBeGreaterThan(300); if (process.env.LOST) fs.writeFileSync(process.env.LOST, lost.join('\n')); expect(lost.slice(0, 20)).toEqual([]);
  }, 30000);
});
