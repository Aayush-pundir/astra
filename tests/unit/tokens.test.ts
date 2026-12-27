import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
const css = readFileSync('src/app/globals.css', 'utf8'), v = (n: string) => css.match(new RegExp(`--${n}: (#[0-9a-f]{6})`))![1];
const lum = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
it.each(['text', 'muted', 'gold', 'violet-text', 'blue', 'good', 'care', 'bad'].flatMap((f) => ['bg', 'panel', 'panel-2'].map((b) => [f, b])))('%s on %s is readable (4.5)', (f, b) => expect(ratio(v(f), v(b))).toBeGreaterThanOrEqual(4.5));
it('control edges and shapes reach 3', () => { for (const s of ['edge', 'violet', 'gold']) for (const b of ['bg', 'panel']) expect(ratio(v(s), v(b))).toBeGreaterThanOrEqual(3); expect(ratio(v('on-gold'), v('gold'))).toBeGreaterThanOrEqual(4.5); });
