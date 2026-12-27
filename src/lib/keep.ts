import { addDays } from '@/engine/time';
import { dateIn } from './money';
import { alive, type Book, type Kind, type Rec } from './records';
// ---------- revision ----------
/** Expanding gaps: 1, 3, then about 2.2 times the last gap. Forgetting starts again. Our own simple schedule, not a named algorithm. */
export const again = (gap: number, knew: 'no' | 'hard' | 'yes') => (knew === 'no' ? 0 : knew === 'hard' ? Math.max(1, Math.round(gap * 1.2)) : gap === 0 ? 1 : gap === 1 ? 3 : Math.min(365, Math.round(gap * 2.2)));
// ---------- reading a document's words ----------
export interface Found { what: 'date' | 'expiry' | 'amount' | 'action'; value: string; from: string }
/** Suggestions only. Nothing becomes a record or a reminder until the person confirms it. Text in a document is never treated as an instruction. */
export function extract(text: string): Found[] {
  const out: Found[] = [], seen = new Set<string>(); for (const m of text.matchAll(/\b(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|\d{1,2} ?(?:st|nd|rd|th)? (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*,? \d{4})\b/gi)) { const d = dateIn(m[1].replace(/(\d)(st|nd|rd|th) /i, '$1 ')); if (!d) continue; const from = text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 20).replace(/\s+/g, ' ').trim(), before = text.slice(Math.max(0, m.index - 45), m.index), what = /expir|valid (till|until|upto|up to|to)|renew|due|last date|before|maturity/i.test(before) ? 'expiry' : 'date', k = what + d; if (!seen.has(k)) { seen.add(k); out.push({ what, value: d, from }); } }
  for (const m of text.matchAll(/(?:₹|rs\.?|inr)\s?([\d,]+(?:\.\d{1,2})?)/gi)) { const v = m[1].replaceAll(',', ''); if (!seen.has(`a${v}`) && Number(v) > 0) { seen.add(`a${v}`); out.push({ what: 'amount', value: v, from: text.slice(Math.max(0, m.index - 50), m.index + m[0].length).replace(/\s+/g, ' ').trim() }); } }
  for (const l of text.split(/\n|(?<=\.) /)) if (/^\s*(?:[-*•]\s*)?(please |kindly |action:|to ?do:|you (must|need to)|submit |pay |renew )/i.test(l) && l.trim().length < 200) out.push({ what: 'action', value: l.trim().replace(/^[-*•]\s*/, ''), from: l.trim() });
  return out.slice(0, 30);
}
/** Printable text inside a PDF that uses plain or deflated text with simple fonts. Scans and most custom fonts give nothing, and the page says so. */
export async function pdfText(buf: ArrayBuffer): Promise<string> {
  const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); const out: string[] = []; let budget = 30e6;
  for (const m of s.matchAll(/<<((?:[^<>]|<(?!<)|>(?!>)|<<[^<>]*>>)*)>>\s*stream\r?\n/g)) {
    if (/\/(Image|FontFile|XObject\s*\/Subtype\s*\/Image)|\/Length1/.test(m[1])) continue; const start = m.index + m[0].length, end = s.indexOf('endstream', start); if (end < 0) continue; let t = s.slice(start, end);
    if (/FlateDecode/.test(m[1])) { try { const ds = new Blob([b.slice(start, end)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(); const parts: string[] = []; try { for (;;) { const { done, value } = await ds.read(); if (done) break; budget -= value.length; if (budget < 0) return out.join('\n'); parts.push(new TextDecoder('latin1').decode(value)); } } catch { /* trailing bytes after the data */ } t = parts.join(''); } catch { continue; } }
    if (!/\bT[jJ]\b/.test(t)) continue; let line = '';
    for (const x of t.matchAll(/\((?:\\.|[^\\()])*\)|(-?\d+(?:\.\d+)?)|\b(Td|TD|Tm|T\*|ET)\b|\]\s*TJ|Tj/g)) { if (x[0][0] === '(') line += x[0].slice(1, -1).replace(/\\([nrt()\\]|[0-7]{1,3})/g, (_, c: string) => (/[0-7]/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: '\n', r: '', t: ' ' } as Record<string, string>)[c] ?? c)); else if (x[2] && line) { out.push(line); line = ''; } else if (x[1] && +x[1] < -200 && line && !line.endsWith(' ')) line += ' '; } if (line) out.push(line);
  }
  const all = out.join('\n'), good = (all.match(/[\w\s.,:;/₹()-]/g) ?? []).length; return all.length && good / all.length > 0.85 ? all.slice(0, 400000) : '';
}
// ---------- finding things ----------
export interface Hit { id: string; kind: Kind; title: string; bit: string; day: string | null; href: string; score: number }
const PLACE: Partial<Record<Kind, [string, string]>> = { note: ['Note', '/notes'], doc: ['Document', '/vault'], journal: ['Journal', '/journal'], goal: ['Goal', '/direction'], decision: ['Decision', '/direction'], scenario: ['Plan', '/direction'], task: ['Task', '/work'], project: ['Work', '/work'], learn: ['Learning', '/learn'], card: ['Card', '/learn'], person: ['Person', '/people'], touch: ['Contact', '/people'], trip: ['Trip', '/trips'], forecast: ['Forecast', '/forecasts'], memory: ['Memory', '/settings'], event: ['Event', '/days'], bill: ['Payment', '/money'], txn: ['Money', '/money'], life: ['Life event', '/direction'], draft: ['Draft', '/people'], review: ['Review', '/days'] };
export const kindWord = (k: Kind) => PLACE[k]?.[0] ?? k;
/** Every word must appear. A title match counts more. All on this device. */
export function find(book: Book, q: string, limit = 40): Hit[] {
  const w = q.toLowerCase().normalize('NFC').split(/\s+/).filter(Boolean); if (!w.length) return []; const out: Hit[] = [];
  for (const r of book.values()) { const p = PLACE[r.kind]; if (!p || r.deleted) continue; const d = r.data as Record<string, unknown>, title = String(d.title ?? d.name ?? d.question ?? d.front ?? d.text ?? d.what ?? d.note ?? p[0]).slice(0, 120), all = Object.entries(d).filter(([k]) => !['mime', 'money', 'engine', 'person', 'item'].includes(k)).map(([, v]) => (Array.isArray(v) ? v.join(' ') : typeof v === 'string' || typeof v === 'number' ? String(v) : '')).join(' \n '), low = all.toLowerCase().normalize('NFC'); if (!w.every((x) => low.includes(x))) continue; const i = low.indexOf(w[0]); out.push({ id: r.id, kind: r.kind, title, bit: all.slice(Math.max(0, i - 40), i + 90).replace(/\s+/g, ' ').trim(), day: r.day, href: p[1], score: w.filter((x) => title.toLowerCase().includes(x)).length * 10 + r.updated / 1e13 }); }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
/** Links a note makes with [[title]], and the notes that point back. */
export const links = (book: Book, r: Rec<'note'>) => { const all = alive(book, 'note'), names = (t: string) => [...t.matchAll(/\[\[([^\]]{1,160})\]\]/g)].map((m) => m[1].trim().toLowerCase()), mine = new Set(names(r.data.text)); return { to: all.filter((x) => x.id !== r.id && (mine.has(x.data.title.toLowerCase()) || r.data.links.includes(x.id))), from: all.filter((x) => x.id !== r.id && (names(x.data.text).includes(r.data.title.toLowerCase()) || x.data.links.includes(r.id))) }; };

// ---------- calendar files ----------
export interface CalEvent { uid: string; title: string; day: string; start: string; end: string; allDay: boolean; repeats: boolean }
const clean = (s: string) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
/** Reads events from an .ics file in the person's own zone. A repeating event is shown once and marked, never expanded by guessing. */
export function icsIn(text: string, zone: string, at: (d: string, t: string, z: string) => number): CalEvent[] {
  const l = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out: CalEvent[] = []; let e: Record<string, [string, string]> | null = null;
  const when = ([p, v]: [string, string]) => { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?/.exec(v); if (!m) return null; const d = `${m[1]}-${m[2]}-${m[3]}`; if (!m[4]) return { d, t: null }; const z = m[7] ? 'UTC' : (/TZID="?([^":;]+)/.exec(p)?.[1] ?? zone); let ms: number; try { ms = at(d, `${m[4]}:${m[5]}`, z); } catch { return null; } const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ms).map((x) => [x.type, x.value])); return { d: `${f.year}-${f.month}-${f.day}`, t: `${f.hour}:${f.minute}` }; };
  for (const x of l) { if (x === 'BEGIN:VEVENT') e = {}; else if (x === 'END:VEVENT' && e) { const s = e.DTSTART && when(e.DTSTART), f = e.DTEND && when(e.DTEND); if (s) out.push({ uid: e.UID?.[1] ?? `${s.d}${out.length}`, title: clean(e.SUMMARY?.[1] ?? 'Untitled').slice(0, 120) || 'Untitled', day: s.d, start: s.t ?? '00:00', end: !s.t ? '23:59' : f && f.t && f.d === s.d && f.t > s.t ? f.t : s.t >= '23:00' ? '23:59' : `${String(+s.t.slice(0, 2) + 1).padStart(2, '0')}${s.t.slice(2)}`, allDay: !s.t, repeats: 'RRULE' in e }); e = null; } else if (e) { const i = x.search(/[:](?=(?:[^"]*"[^"]*")*[^"]*$)/); if (i > 0) { const k = x.slice(0, i); e[k.split(';')[0].toUpperCase()] ??= [k, x.slice(i + 1)]; } } }
  return out;
}
export function icsOut(list: { id: string; title: string; day: string; start?: string; end?: string }[], at: (d: string, t: string) => number, stamp: number): string {
  const z = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, ''), esc = (s: string) => s.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n'), fold = (s: string) => { const out: string[] = []; let c = ''; for (const ch of s) { if (new TextEncoder().encode(c + ch).length > 73) { out.push(c); c = ` ${ch}`; } else c += ch; } return [...out, c].join('\r\n'); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Astra//EN', ...list.flatMap((e) => ['BEGIN:VEVENT', `UID:${e.id}@astra`, `DTSTAMP:${z(stamp)}`, ...(e.start ? [`DTSTART:${z(at(e.day, e.start))}`, `DTEND:${z(at(e.day, e.end ?? e.start))}`] : [`DTSTART;VALUE=DATE:${e.day.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${addDays(e.day, 1).replaceAll('-', '')}`]), `SUMMARY:${esc(e.title)}`, 'END:VEVENT']), 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
// ---------- Apple Health export ----------
const HK: Record<string, ['steps' | 'walk' | 'resting' | 'burned' | 'exercise' | 'weight', 'sum' | 'last']> = { StepCount: ['steps', 'sum'], DistanceWalkingRunning: ['walk', 'sum'], RestingHeartRate: ['resting', 'last'], ActiveEnergyBurned: ['burned', 'sum'], AppleExerciseTime: ['exercise', 'sum'], BodyMass: ['weight', 'last'] };
export interface DayMeasure { day: string; what: (typeof HK)[string][0]; value: number; unit: string; source: string }
/** Daily totals from export.xml. When two devices counted the same day, the larger source is used, since adding them would count twice. */
export function healthIn(xml: string, add = new Map<string, Map<string, { v: number; u: string }>>()) {
  for (const m of xml.matchAll(/<Record ([^>]*?)\/?>/g)) { const a = Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((x) => [x[1], x[2]])), t = HK[(a.type ?? '').replace('HKQuantityTypeIdentifier', '')], v = Number(a.value); if (!t || !Number.isFinite(v) || !a.startDate) continue; const k = `${a.startDate.slice(0, 10)}|${t[0]}`, s = add.get(k) ?? new Map(); const o = s.get(a.sourceName ?? '') ?? { v: 0, u: a.unit ?? '' }; o.v = t[1] === 'sum' ? o.v + v : v; s.set(a.sourceName ?? '', o); add.set(k, s); }
  return add;
}
export const healthDays = (add: ReturnType<typeof healthIn>): DayMeasure[] => [...add].map(([k, s]) => { const [day, what] = k.split('|'), [source, { v, u }] = [...s].sort((a, b) => b[1].v - a[1].v)[0]; return { day, what: what as DayMeasure['what'], value: Math.round(v * 100) / 100, unit: u.slice(0, 20), source: `Apple Health: ${source}`.slice(0, 80) }; });
// ---------- encrypted backup ----------
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, raw = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const key = async (pass: string, salt: Uint8Array<ArrayBuffer>) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export async function lock(text: string, pass: string) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt), new TextEncoder().encode(text)); return JSON.stringify({ app: 'astra-locked', format: 1, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(c)) }); }
export async function unlock(text: string, pass: string) { const x = JSON.parse(text) as { salt: string; iv: string; data: string }; try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(x.iv) }, await key(pass, raw(x.salt)), raw(x.data))); } catch { throw new Error('Wrong password, or the file was changed.'); } }
