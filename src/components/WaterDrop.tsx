/** Shows recorded water against the person's own target. "Not logged" has no water and a dashed edge, unlike a recorded zero. */
export function WaterDrop({ ml, target, size = 132 }: { ml: number | null; target: number | null; size?: number }) {
  const part = ml == null || !target ? 0 : Math.min(1, ml / target), level = 112 - part * 84;
  const say = ml == null ? 'Water not logged today' : `${ml} ml recorded${target ? ` of your ${target} ml target` : ', no target set'}`;
  return (
    <svg viewBox="0 0 100 130" width={size * 0.77} height={size} role="img" aria-label={say} className={ml == null ? 'drop unlogged' : 'drop'}>
      <defs><clipPath id="drop-shape"><path d="M50 8 C62 34 84 54 84 78 A34 34 0 0 1 16 78 C16 54 38 34 50 8Z" /></clipPath></defs>
      <g clipPath="url(#drop-shape)">
        <g className="drop-water" style={{ transform: `translateY(${level}px)` }}><path key={ml} d="M-60 4 Q-45 -3 -30 4 T0 4 T30 4 T60 4 T90 4 T120 4 T150 4 V130 H-60Z" /></g>
      </g>
      <path d="M50 8 C62 34 84 54 84 78 A34 34 0 0 1 16 78 C16 54 38 34 50 8Z" className="drop-edge" />
      <ellipse cx="50" cy="117" rx="34" ry="5" className="drop-base" />
    </svg>
  );
}
