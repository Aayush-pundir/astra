import { expect, it } from 'vitest';
import { astronomy } from '@/engine/astronomy';
import { swiss } from '@/engine/swiss';
import type { Planet } from '@/engine/types';
it('the solar-system view agrees between two independent ephemerides, 1900 to 2100', async () => {
  const s = await swiss(), a = astronomy(); let lon = 0, r = 0;
  for (let y = 1900; y <= 2100; y += 5) for (const p of ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as Planet[]) { const t = Date.UTC(y, (y * 7) % 12, 11), x = s.helio(t, p), z = a.helio(t, p); lon = Math.max(lon, Math.abs(((x.lon - z.lon + 540) % 360) - 180)); r = Math.max(r, Math.abs(x.r - z.r) / x.r); }
  console.log(`heliocentric: longitude within ${(lon * 60).toFixed(2)} arcmin, distance within ${(r * 100).toFixed(4)}%`); expect(lon).toBeLessThan(0.03); expect(r).toBeLessThan(0.001);
});
