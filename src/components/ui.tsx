import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type Kind = 'astronomy' | 'tradition' | 'record' | 'guidance';
const KIND: Record<Kind, [string, ReactNode]> = {
  astronomy: ['Astronomy', <circle key="a" cx="6" cy="6" r="4" />],
  tradition: ['Tradition', <path key="t" d="M6 1.2 10.8 6 6 10.8 1.2 6Z" />],
  record: ['Your record', <rect key="r" x="2" y="2" width="8" height="8" />],
  guidance: ['Health guidance', <path key="g" d="M6 1.5v9M1.5 6h9" />],
};
/** The four kinds of information. Shape and word carry the meaning, never colour alone. */
export function KindTag({ kind }: { kind: Kind }) {
  const [word, shape] = KIND[kind];
  return <span className={`kind kind-${kind}`}><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">{shape}</svg>{word}</span>;
}

/** A section on its own panel. */
export function Plate({ title, kind, action, children, className = '', id }: { title: string; kind?: Kind; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  const hid = `h-${id ?? title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <section className={`plate ${className}`} aria-labelledby={hid}>
      <header><h2 id={hid}>{title}</h2>{kind && <KindTag kind={kind} />}{action && <div className="plate-action">{action}</div>}</header>
      {children}
    </section>
  );
}

export function Button({ look = 'line', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: 'solid' | 'line' | 'quiet' }) {
  return <button type="button" {...p} className={`btn btn-${look} ${className}`} />;
}

export function Choice<T extends string | number>({ label, options, value, onChange, hideLabel }: { label: string; options: { value: T; text: string; hint?: string }[]; value: T | null; onChange: (v: T) => void; hideLabel?: boolean }) {
  return (
    <div className="choice" role="group" aria-label={label}>
      {!hideLabel && <span className="choice-label" aria-hidden="true">{label}</span>}
      <div className="choice-row">
        {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} aria-label={o.hint ? `${o.text}, ${o.hint}` : undefined} onClick={() => onChange(o.value)}>{o.text}</button>)}
      </div>
    </div>
  );
}

export function Switch({ label, note, checked, onChange, disabled }: { label: string; note?: string; checked: boolean; onChange?: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} className="switch" onClick={() => onChange?.(!checked)}>
      <span><b>{label}</b>{note && <small>{note}</small>}</span><i aria-hidden="true" />
    </button>
  );
}

/** Empty, loading, failed and offline each have their own look and words. */
export function StateNote({ state, title, children, action }: { state: 'empty' | 'loading' | 'failed' | 'offline'; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className={`state state-${state}`} role={state === 'failed' ? 'alert' : 'status'}>
      <span className="state-mark" aria-hidden="true" />
      <div><b>{title}</b>{children && <p>{children}</p>}{action}</div>
    </div>
  );
}
export const Skeleton = ({ lines = 3 }: { lines?: number }) => (
  <div className="skeleton" role="status" aria-label="Loading">{Array.from({ length: lines }, (_, i) => <span key={i} style={{ width: `${92 - i * 17}%` }} />)}</div>
);
