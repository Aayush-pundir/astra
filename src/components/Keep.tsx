'use client';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import { alive, type InputOf, type Kind, type Rec } from '@/lib/records';
export interface Field { key: string; label: string; type?: 'text' | 'long' | 'number' | 'date' | 'time' | 'select' | 'check' | 'tags'; options?: readonly (string | readonly [string, string])[]; hint?: string; max?: number; need?: boolean; step?: string; min?: number; /** Empty is saved as null. */ empty?: boolean; list?: string[] }
type Values = Record<string, unknown>;
const show = (f: Field, v: unknown) => (f.type === 'tags' ? ((v as string[] | undefined) ?? []).join(', ') : v === null || v === undefined ? '' : String(v));
/** One form for every kind of record, so saving, checking and errors behave the same everywhere. */
export function Form({ fields, start = {}, onSave, onCancel, submit = 'Save', label }: { fields: Field[]; start?: Values; onSave: (v: Values) => void; onCancel?: () => void; submit?: string; label: string }) {
  const id = useId(), fresh = () => Object.fromEntries(fields.map((f) => [f.key, f.type === 'check' ? !!start[f.key] : show(f, start[f.key]) || (f.type === 'select' && f.need !== false && !f.empty ? String(([] as (string | readonly [string, string])[]).concat(f.options ?? []).map((o) => (typeof o === 'string' ? o : o[0]))[0] ?? '') : '')])) as Record<string, string | boolean>, [v, setV] = useState(fresh), [err, setErr] = useState(''), missing = fields.some((f) => f.need && f.type !== 'select' && f.type !== 'check' && !String(v[f.key]).trim());
  const save = () => { const out: Values = {}; for (const f of fields) { const x = v[f.key]; if (f.type === 'check') out[f.key] = x; else if (f.type === 'number') { const n = String(x).trim() === '' ? (f.empty ? null : 0) : Number(x); if (n !== null && !Number.isFinite(n)) return setErr(`${f.label} is not a number.`); out[f.key] = n; } else if (f.type === 'tags') out[f.key] = [...new Set(String(x).split(',').map((t) => t.trim().slice(0, 30)).filter(Boolean))].slice(0, 12); else { const t = String(x).trim(); out[f.key] = !t && (f.empty || f.type === 'date' || f.type === 'time') ? null : t; } } try { onSave(out); setErr(''); if (!onCancel) setV(fresh()); } catch { setErr('Something here is out of range. Check the numbers and dates.'); } };
  return <form className="keep-form" aria-label={label} noValidate onSubmit={(e) => { e.preventDefault(); if (!missing) save(); }}>
    {fields.map((f) => { const p = { id: `${id}-${f.key}`, value: String(v[f.key]), onChange: (e: { target: { value: string } }) => setV({ ...v, [f.key]: e.target.value }) }, note = f.hint && <small id={`${p.id}-h`}>{f.hint}</small>, by = f.hint ? `${p.id}-h` : undefined;
      if (f.type === 'check') return <label key={f.key} className="check"><input type="checkbox" checked={!!v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.checked })} /><span>{f.label}</span></label>;
      return <div key={f.key} className={f.type === 'long' ? 'field wide' : 'field'}><label htmlFor={p.id}>{f.label}</label>{f.type === 'long' ? <textarea {...p} rows={3} maxLength={f.max ?? 1000} aria-describedby={by} /> : f.type === 'select' ? <select {...p} aria-describedby={by}>{f.empty && <option value="">None</option>}{(f.options ?? []).map((o) => <option key={typeof o === 'string' ? o : o[0]} value={typeof o === 'string' ? o : o[0]}>{typeof o === 'string' ? o[0].toUpperCase() + o.slice(1) : o[1]}</option>)}</select> : <><input {...p} type={f.type === 'number' ? 'text' : f.type === 'tags' ? 'text' : (f.type ?? 'text')} inputMode={f.type === 'number' ? 'decimal' : undefined} maxLength={f.type === 'date' || f.type === 'time' ? undefined : (f.max ?? 160)} aria-describedby={by} list={f.list ? `${p.id}-l` : undefined} />{f.list && <datalist id={`${p.id}-l`}>{f.list.map((x) => <option key={x} value={x} />)}</datalist>}</>}{note}</div>; })}
    {err && <p className="err" role="alert">{err}</p>}<div className="row"><Button type="submit" look="solid" disabled={missing}>{submit}</Button>{onCancel && <Button onClick={onCancel}>Cancel</Button>}</div></form>;
}
/** A closed "Add" button that opens the form. */
export function Add({ label, ...p }: { label: string; fields: Field[]; start?: Values; onSave: (v: Values) => void; submit?: string }) {
  const [open, setOpen] = useState(false); return open ? <Form {...p} label={label} onSave={(v) => { p.onSave(v); setOpen(false); }} onCancel={() => setOpen(false)} /> : <div className="row"><Button look="solid" onClick={() => setOpen(true)}>{label}</Button></div>;
}
/** One saved entry with its own Change and Delete. */
export function Entry<K extends Kind>({ r, fields, name, sub, children, actions, href }: { r: Rec<K>; fields: Field[]; name: string; sub?: ReactNode; children?: ReactNode; actions?: ReactNode; href?: string }) {
  const { put, remove } = useApp(), [edit, setEdit] = useState(false);
  if (edit) return <li className="entry"><Form label={`Change ${name}`} fields={fields} start={r.data as Values} onCancel={() => setEdit(false)} onSave={(v) => { put(r.kind, { ...(r.data as object), ...v } as InputOf<K>, { id: r.id, day: r.day }); setEdit(false); }} /></li>;
  return <li className="entry" id={r.id}><div className="entry-head"><span>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{own(name)}</a> : <b>{own(name)}</b>}{sub && <small>{sub}</small>}</span><span className="row">{actions}<Button look="quiet" onClick={() => setEdit(true)}>Change<span className="sr">, {own(name)}</span></Button><Button look="quiet" onClick={() => remove([r.id])}>Delete<span className="sr">, {own(name)}</span></Button></span></div>{children}</li>;
}
export const useAll = <K extends Kind>(k: K) => alive(useApp().book, k);
export const Stat = ({ items }: { items: [string, ReactNode][] }) => <dl className="stat">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? <span className="muted">Not logged</span>}</dd></div>)}</dl>;
/** A bar with its value in words beside it. */
export const Bar = ({ share, label }: { share: number; label: string }) => <div className="bar" role="img" aria-label={label}><i style={{ width: `${Math.round(share * 100)}%` }} /></div>;
export const only = (href: string) => (/^https?:\/\//i.test(href) ? href : undefined);
