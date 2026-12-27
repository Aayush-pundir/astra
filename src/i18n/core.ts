import Link from 'next/link';
import { Fragment } from 'react';
import { HI, HINGLISH } from './words';
/** Words are translated where text meets the page. English is the key, so a missing translation shows English, never a blank. */
export type Lang = 'en' | 'hi' | 'hinglish';
const OPEN = '\uE000', SHUT = '\uE001', SLOT = '\uE002';
/** Marks text the person wrote. It is shown exactly as written in every language. */
export const own = (s: string | null | undefined) => (s ? OPEN + s + SHUT : '');
const bare = (s: string) => (s.includes(OPEN) || s.includes(SHUT) ? s.replaceAll(OPEN, '').replaceAll(SHUT, '') : s);
let lang: Lang = 'en', table = new Map<string, string>(), rules: { re: RegExp; to: string; size: number }[] = [], cache = new Map<string, { out: string; lost: string[] }>();
/** Lines with no translation yet. Kept on the page so the language test can list them. */
export const missing = new Set<string>(); (globalThis as { astraMissing?: Set<string> }).astraMissing = missing;
export const language = () => lang;
/** `{}` stands for anything. A slot number may be given in the translation, as {2}, when the order changes. */
export function compile(words: Record<string, string>) {
  const t = new Map<string, string>(), r: typeof rules = [];
  for (const [k, v] of Object.entries(words)) if (k.includes('{}')) r.push({ re: new RegExp(`^${k.split('{}').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+?)')}$`), to: v, size: k.replaceAll('{}', '').length }); else t.set(k, v);
  return { t, r: r.sort((a, b) => b.size - a.size) };
}
export function setLanguage(l: Lang) { if (l === lang) return; lang = l; cache = new Map(); missing.clear(); if (l === 'en') { table = new Map(); rules = []; } else ({ t: table, r: rules } = compile(l === 'hi' ? HI : HINGLISH)); }
// Hinglish writes day and month names as English does.
const WHEN = /\b(?:(?:Mon|Tues?|Wed(?:nes)?|Thu(?:rs)?|Fri|Sat(?:ur)?|Sun)(?:day)?|Jan(?:uary)?|Feb(?:ruary)?|March|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b/g;
const plain = (s: string) => { const t = s.replace(/\uE000[\s\S]*?\uE001/g, ''); return !/[A-Za-z]{2}/.test(t) || (!table.has(s) && !/[A-Za-z]{2}/.test(t.replace(WHEN, ''))); };
/** `lost` collects the pieces that stayed in English, so a short pattern that would cut an unknown sentence can be refused. */
function find(s: string, deep = 0, lost: string[] = []): string {
  const hit = cache.get(s); if (hit) { lost.push(...hit.lost); return hit.out; } if (plain(s)) return s;
  const pad = /^(\s*)([\s\S]*?)(\s*)$/.exec(s)!, x = pad[2], mine: string[] = []; let out = table.get(x) ?? table.get(x[0].toLowerCase() + x.slice(1)) ?? table.get(x[0].toUpperCase() + x.slice(1));
  const parts = x.split(/(?<=[.?!])\s+(?=[A-Z“0-9\uE000\uE002])/);
  if (out === undefined && parts.length > 1) { const bad: string[] = [], all = parts.map((p) => find(p, deep + 1, bad)).join(' '); if (!bad.length) out = all; }
  if (out === undefined) for (const { re, to, size } of rules) {
    const m = re.exec(x); if (!m) continue; const bad: string[] = [], got = m.slice(1).map((v) => find(v, deep + 1, bad));
    // A short pattern such as “{} to {}” fits half the language. It counts only when everything it holds is known too.
    if (size < 9 && bad.length) continue;
    let i = 0; out = to.replace(/\{(\d?)\}/g, (_, n: string) => got[n ? +n - 1 : i++]); mine.push(...bad); break;
  }
  if (out === undefined && deep < 6) { // pictures and controls at either end do not change the words between them
    const m = /^((?:\uE002[\uE100-\uE1FF]\s*)*)([\s\S]*?)((?:\s*\uE002[\uE100-\uE1FF])*)$/.exec(x)!; if ((m[1] || m[3]) && m[2]) out = m[1] + find(m[2], deep + 1, mine) + m[3];
  }
  if (out === undefined && deep < 6) { // a run of sentences, or a list, may be known piece by piece
    if (parts.length > 1) out = parts.map((p) => find(p, deep + 1, mine)).join(' ');
    else for (const [end, stop] of [[/\.$/, lang === 'hi' ? '।' : '.'], [/, /, ', ']] as const) { if (out !== undefined || !end.test(x)) continue; const bad: string[] = [], bits = x.split(end).filter(Boolean).map((v) => find(v, deep + 1, bad)); if (!bad.length) out = stop === ', ' ? bits.join(stop) : bits.join('') + stop; }
  }
  if (out === undefined) { mine.push(x); out = x; }
  out = pad[1] + out + pad[3]; if (cache.size > 6000) cache.clear(); cache.set(s, { out, lost: mine }); lost.push(...mine); if (!deep) mine.forEach((v) => missing.add(v)); return out;
}
export const tr = (s: string) => bare(lang === 'en' ? s : find(s));
const text = (x: unknown): x is string | number => typeof x === 'string' || typeof x === 'number';
/** Joins the words of one element, translates them as a sentence, and puts nested elements back where the sentence needs them. */
export function children(c: unknown): unknown {
  if (typeof c === 'string') return tr(c); if (!Array.isArray(c)) return c;
  if (c.some(Array.isArray)) c = c.map((x) => (Array.isArray(x) ? children(x) : x)); if (!(c as unknown[]).some(text)) return c; const list = c as unknown[]; 
  if (lang === 'en') return list.map((x) => (typeof x === 'string' ? bare(x) : x));
  const held: unknown[] = []; const line = list.map((x) => (text(x) ? String(x) : x === null || x === undefined || typeof x === 'boolean' ? '' : SLOT + String.fromCharCode(0xe100 + held.push(x) - 1))).join('');
  return find(line).split(/(\uE002[\uE100-\uE1FF])/).map((p) => (p[0] === SLOT ? held[p.charCodeAt(1) - 0xe100] : bare(p)));
}
/** Drawn by a library that does not use this translator, so their words are changed here. Our own components pass words on to plain elements. */
const LEAF = new Set<unknown>([Fragment, Link]), ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
export function props(type: unknown, p: Record<string, unknown> | null) {
  if ((typeof type !== 'string' && !LEAF.has(type)) || !p) return p; let q = p;
  if ('children' in p && type !== 'style' && type !== 'script' && type !== 'textarea') { const c = children(p.children); if (c !== p.children) q = { ...q, children: c }; }
  for (const a of ATTRS) if (typeof p[a] === 'string') { const t = tr(p[a] as string); if (t !== p[a]) q = { ...q, [a]: t }; }
  return q;
}
