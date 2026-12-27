'use client';
import { Held } from '@/components/Today';
import { Plate } from '@/components/ui';
import { addDays } from '@/engine/time';
import { useApp } from '@/lib/app';
import { tone } from '@/lib/astro';
export function InsightsPage() {
  const { today, reading, hidden, date } = useApp(), held = hidden(today), r = held ? null : reading(today), top = r ? Math.max(1, ...r.factors.map((f) => Math.abs(f.pts))) : 1;
  return (
    <div className="page"><h1>{r ? `Why today reads as ${tone(r.score).toLowerCase()}` : 'Why today'}</h1>
      <p className="lead">Each line is one traditional factor and where it comes from. The texts say which way a factor leans. The weights are ours, so this is not a probability.</p>
      {r ? <Plate title="Factors" kind="tradition">
        <ul className="ledger">{r.factors.map((f) => <li key={f.label}><div className="bar" aria-hidden="true"><i className={f.pts > 0 ? 'up' : 'down'} style={{ width: `${(Math.abs(f.pts) / top) * 50}%` }} /></div><div><p>{f.label}</p><small>{f.pts > 0 ? 'Supports' : f.pts < 0 ? 'Strains' : 'Neutral'}, weight {Math.abs(f.pts)}. {f.source}</small></div></li>)}</ul>
        <p className="muted small">Formula “{r.formula}”, {r.engine}. The reading is taken for local noon.</p>
      </Plate> : <Held day={today} />}
      <Plate title="The next seven days" kind="tradition">
        <ol className="week">{Array.from({ length: 7 }, (_, i) => addDays(today, i + 1)).map((d) => { const h = hidden(d), s = h ? 0 : reading(d).score; return <li key={d}><span>{date(d, { weekday: 'short' })}</span><span className="muted">{date(d, { day: 'numeric', month: 'short' })}</span><i style={{ '--v': s } as React.CSSProperties} aria-hidden="true" /><b className={h ? 'muted' : ''}>{h ? 'Held back' : tone(s)}</b></li>; })}</ol>
      </Plate>
    </div>);
}
