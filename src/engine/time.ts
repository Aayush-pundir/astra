/** Local clock time to UTC through the IANA zone data built into the browser or Node. */
const cache = new Map<string, Intl.DateTimeFormat>();
export function offsetAt(ms: number, zone: string): number {
  let f = cache.get(zone);
  if (!f) cache.set(zone, (f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })));
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}
export type LocalTime = { kind: 'ok'; ms: number } | { kind: 'twice'; first: number; second: number } | { kind: 'never'; before: number; after: number };
/** A clock time can happen once, twice (clocks went back) or never (clocks went forward). The person decides, not the code. */
export function toUtc(date: string, time: string, zone: string): LocalTime {
  const wall = Date.parse(`${date}T${time.length === 5 ? time + ':00' : time}Z`);
  if (Number.isNaN(wall)) throw new RangeError('That is not a valid date and time.');
  const offs = [...new Set([wall - 86400000, wall, wall + 86400000].map((t) => offsetAt(t, zone)))];
  const hits = [...new Set(offs.map((o) => wall - o).filter((t) => offsetAt(t, zone) === wall - t))].sort((a, b) => a - b);
  if (hits.length === 1) return { kind: 'ok', ms: hits[0] };
  if (hits.length > 1) return { kind: 'twice', first: hits[0], second: hits[hits.length - 1] };
  const c = offs.map((o) => wall - o).sort((a, b) => a - b); return { kind: 'never', before: c[0], after: c[c.length - 1] };
}
export const localDay = (ms: number, zone: string) => new Date(ms + offsetAt(ms, zone)).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
/** UTC moment of a local clock hour, taking the first when it happens twice. */
export function at(day: string, time: string, zone: string): number {
  const r = toUtc(day, time, zone); return r.kind === 'ok' ? r.ms : r.kind === 'twice' ? r.first : r.after;
}
/** Indian clocks before the end of 1945 changed more than once, and big cities kept their own time. */
export const oldIndianTime = (date: string, zone: string) => zone === 'Asia/Kolkata' && date < '1945-10-16';
