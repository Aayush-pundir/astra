import Image, { type StaticImageData } from 'next/image';
import sun from '@/art/sun.webp';
import mercury from '@/art/mercury.webp';
import venus from '@/art/venus.webp';
import mars from '@/art/mars.webp';
import jupiter from '@/art/jupiter.webp';
import saturn from '@/art/saturn.webp';
import uranus from '@/art/uranus.webp';
import neptune from '@/art/neptune.webp';
import earth from '@/art/earth.webp';
import type { BodyId } from '@/lib/astro';

export const PICTURE: Partial<Record<BodyId | 'Earth', StaticImageData>> = { Earth: earth, Sun: sun, Mercury: mercury, Venus: venus, Mars: mars, Jupiter: jupiter, Saturn: saturn, Uranus: uranus, Neptune: neptune };

/** Moon drawn at its real phase. `phase` is the Moon's angle ahead of the Sun, 0 new, 180 full. */
export function MoonPhase({ phase, size }: { phase: number; size: number }) {
  const p = ((phase % 360) + 360) % 360, waxing = p <= 180, half = waxing ? p : 360 - p, r = 46, rx = r * Math.abs(Math.cos((half * Math.PI) / 180));
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" className="moon">
      <circle r={r} fill="#141b38" stroke="#4a557e" strokeWidth=".8" />
      <g transform={waxing ? undefined : 'scale(-1 1)'}><path d={`M0,${-r} A${r},${r} 0 0 1 0,${r} A${rx.toFixed(2)},${r} 0 0 ${half < 90 ? 0 : 1} 0,${-r}Z`} fill="#dfe4f5" /></g>
      <g fill="#8f99bd" opacity=".35"><circle cx="-14" cy="-16" r="9" /><circle cx="12" cy="-20" r="6" /><circle cx="6" cy="6" r="11" /><circle cx="-18" cy="16" r="6" /><circle cx="20" cy="22" r="4" /></g>
    </svg>
  );
}
/** Rahu and Ketu are points where the Moon's path crosses the Sun's, so they are drawn as a crossing and not as planets. */
function Node({ id, size }: { id: 'Rahu' | 'Ketu'; size: number }) {
  const x = id === 'Rahu' ? 30 : -30, c = id === 'Rahu' ? '#b3a1ff' : '#ff9d8a';
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true">
      <g fill="none" strokeWidth="1.2"><ellipse rx="42" ry="15" stroke="#c6a15b" transform="rotate(-14)" /><ellipse rx="42" ry="15" stroke="#7a86b8" transform="rotate(14)" /></g>
      <circle cx={x} r="6" fill={c} /><circle cx={x} r="11" fill="none" stroke={c} strokeWidth=".8" /><circle cx={-x} r="2" fill="#7a86b8" />
    </svg>
  );
}
export function Body({ id, size, phase = 180, priority }: { id: BodyId | 'Earth'; size: number; phase?: number; priority?: boolean }) {
  const pic = PICTURE[id];
  if (pic) return <Image src={pic} alt="" width={size} height={size} sizes={`${size}px`} priority={priority} className="planet" />;
  if (id === 'Moon') return <MoonPhase phase={phase} size={size} />;
  return <Node id={id as 'Rahu' | 'Ketu'} size={size} />;
}
