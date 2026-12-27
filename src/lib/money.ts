import { addDays } from '@/engine/time';
import { alive, type Book, type DataOf } from './records';
/** Plain arithmetic, each with its formula stated on screen. Nothing here forecasts a market or suggests a product. */
export const compound = (start: number, monthly: number, yearly: number, months: number) => { const r = yearly / 1200; return r ? start * (1 + r) ** months + (monthly * ((1 + r) ** months - 1)) / r : start + monthly * months; };
export const emi = (loan: number, yearly: number, months: number) => { const r = yearly / 1200; return r ? (loan * r * (1 + r) ** months) / ((1 + r) ** months - 1) : loan / months; };
/** Months to clear a debt, or null when the payment does not cover the interest. */
export const payoff = (loan: number, yearly: number, pay: number) => { const r = yearly / 1200; if (pay <= loan * r) return null; return r ? Math.ceil(-Math.log(1 - (loan * r) / pay) / Math.log(1 + r) - 1e-9) : Math.ceil(loan / pay); };
export const real = (value: number, inflation: number, years: number) => value / (1 + inflation / 100) ** years;
export type Txn = { day: string; out: boolean; amount: number; cat: string; money: string; note: string; fixed: boolean };
export const txns = (book: Book): Txn[] => alive(book, 'txn').map((r) => ({ ...r.data, day: r.day! }));
export interface Month { month: string; inn: number; out: number; left: number; rate: number | null; cats: [string, number][] }
/** One currency at a time. Amounts in different currencies are never added together. */
export function month(list: Txn[], m: string, money: string): Month | null {
  const t = list.filter((x) => x.day.startsWith(m) && x.money === money); if (!t.length) return null; const c = new Map<string, number>(); let inn = 0, out = 0;
  for (const x of t) if (x.out) { out += x.amount; c.set(x.cat, (c.get(x.cat) ?? 0) + x.amount); } else inn += x.amount;
  return { month: m, inn, out, left: inn - out, rate: inn > 0 ? Math.round(((inn - out) / inn) * 100) : null, cats: [...c].sort((a, b) => b[1] - a[1]) };
}
/** Only what the entries show: repeated charges, and categories that moved a lot against their own earlier average. */
export function patterns(list: Txn[], m: string, money: string) {
  const mine = list.filter((x) => x.out && x.money === money), months = [...new Set(mine.map((x) => x.day.slice(0, 7)))].filter((x) => x < m).sort().slice(-3), out: { kind: 'repeat' | 'up' | 'down'; text: string }[] = [];
  const by = new Map<string, Set<string>>(); for (const x of mine) if (x.note.trim()) { const k = `${x.note.trim().toLowerCase()}|${x.amount}`; by.set(k, (by.get(k) ?? new Set()).add(x.day.slice(0, 7))); }
  for (const [k, s] of by) if (s.size >= 3) out.push({ kind: 'repeat', text: `${k.split('|')[0]}, ${k.split('|')[1]}, in ${s.size} months` });
  if (months.length >= 2) { const now = month(list, m, money); for (const [c, v] of now?.cats ?? []) { const avg = months.reduce((a, q) => a + (month(list, q, money)?.cats.find((z) => z[0] === c)?.[1] ?? 0), 0) / months.length; if (avg > 0 && (v > avg * 1.4 || v < avg * 0.6)) out.push({ kind: v > avg ? 'up' : 'down', text: `${c}: ${Math.round(v)} against an average of ${Math.round(avg)}` }); } }
  return out;
}
export type Plan = DataOf<'scenario'>;
/** Month by month from the numbers the person typed. `out` is the month the savings run out, or null. */
export function project(p: Plan, months = 60) {
  const line: { month: number; saved: number }[] = [{ month: 0, saved: p.saved }]; let s = p.saved, out: number | null = null;
  for (let i = 1; i <= months; i++) { const y = Math.floor((i - 1) / 12), gap = i > p.month && i <= p.month + p.gap, base = i > p.month && p.after !== null ? p.after : p.income, since = i > p.month && p.after !== null ? Math.floor((i - p.month - 1) / 12) : y; s = s * (1 + p.growth / 1200) + (gap ? 0 : base * (1 + p.raise / 100) ** since) - p.spend * (1 + p.rise / 100) ** y - (i === p.month || (p.month === 0 && i === 1) ? p.cost : 0); if (s < 0 && out === null) out = i; line.push({ month: i, saved: Math.round(s) }); }
  return { line, end: Math.round(s), out, low: Math.min(...line.map((x) => x.saved)) };
}
/** Which typed number moves the result most, by changing each one by a tenth. */
export function levers(p: Plan, months = 60) { const base = project(p, months).end, t = (['income', 'spend', 'raise', 'rise', 'growth', 'cost', 'after'] as const).filter((k) => p[k]).map((k) => ({ key: k, change: project({ ...p, [k]: p[k]! * 1.1 }, months).end - base })); return t.sort((a, b) => Math.abs(b.change) - Math.abs(a.change)); }
export const next = (due: string, every: DataOf<'bill'>['every']) => { if (every === 'once') return null; const d = new Date(`${due}T00:00Z`), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + { month: 1, quarter: 3, year: 12 }[every]); d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d.toISOString().slice(0, 10); };
export const bills = (book: Book, today: string, days: number) => alive(book, 'bill').filter((b) => b.data.due <= addDays(today, days)).sort((a, b) => a.data.due.localeCompare(b.data.due));

// ---------- bank statement from a file ----------
export function csvRows(text: string): string[][] {
  const rows: string[][] = [[]]; let cell = '', q = false; const sep = (text.split('\n', 1)[0].match(/;/g)?.length ?? 0) > (text.split('\n', 1)[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"') q = true; else if (c === sep) { rows.at(-1)!.push(cell); cell = ''; } else if (c === '\n') { rows.at(-1)!.push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); } else cell += c; }
  rows.at(-1)!.push(cell); return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** Day first, as in India. A real calendar date or null: 31/02 is refused. */
export function dateIn(s: string): string | null {
  let m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), y: number, mo: number, d: number;
  if (m) [y, mo, d] = [+m[1], +m[2], +m[3]]; else if ((m = /^\s*(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})/.exec(s))) [d, mo, y] = [+m[1], +m[2], +m[3]]; else if ((m = /^\s*(\d{1,2})[-/. ]?([A-Za-z]{3,9})[-/., ]+(\d{2,4})/.exec(s))) [d, mo, y] = [+m[1], MON.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[3]]; else return null;
  if (y < 100) y += 2000; const t = new Date(Date.UTC(y, mo - 1, d)); return mo && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d && y >= 1900 && y <= 2200 ? t.toISOString().slice(0, 10) : null;
}
export const numIn = (s: string) => { const neg = /^\s*[-(]|\bdr\b/i.test(s), n = Number(s.replace(/[^\d.]/g, '')); return /\d/.test(s) && Number.isFinite(n) ? (neg ? -n : n) : null; };
/** Finds the columns by their names. Rows that cannot be read are counted, never guessed. */
export function statement(text: string, money: string): { rows: Txn[]; bad: number } | null {
  const all = csvRows(text), at = all.findIndex((r) => r.some((c) => /date/i.test(c)) && r.some((c) => /amount|debit|withdraw|credit|deposit/i.test(c))); if (at < 0) return null; const h = all[at], col = (re: RegExp, not?: RegExp) => h.findIndex((c) => re.test(c) && !(not?.test(c)));
  const date = col(/date/i), debit = col(/debit|withdraw|paid out/i), credit = col(/credit|deposit|paid in/i, /card/i), amount = col(/amount/i, /debit|credit|withdraw|deposit/i), note = col(/narration|description|particular|details|remark|payee/i), rows: Txn[] = []; let bad = 0;
  for (const r of all.slice(at + 1)) { const day = dateIn(r[date] ?? ''), o = debit >= 0 ? numIn(r[debit] ?? '') : null, i = credit >= 0 ? numIn(r[credit] ?? '') : null, a = amount >= 0 ? numIn(r[amount] ?? '') : null, v = o ? -Math.abs(o) : i ? Math.abs(i) : a; if (!day || !v) { bad++; continue; } rows.push({ day, out: v < 0, amount: Math.abs(v), cat: guess(r[note] ?? '', v < 0), money, note: (r[note] ?? '').slice(0, 200), fixed: false }); }
  return { rows, bad };
}
export const CATS = ['Food', 'Home', 'Travel', 'Bills', 'Health', 'Learning', 'Family', 'Shopping', 'Fun', 'Loan', 'Tax', 'Savings', 'Other'], INCOME = ['Salary', 'Business', 'Interest', 'Gift', 'Other'];
const guess = (n: string, out: boolean) => !out ? (/salary|payroll/i.test(n) ? 'Salary' : /interest/i.test(n) ? 'Interest' : 'Other') : /swiggy|zomato|restaurant|grocer|food|cafe/i.test(n) ? 'Food' : /uber|ola\b|irctc|fuel|petrol|metro|flight/i.test(n) ? 'Travel' : /electric|recharge|broadband|water bill|gas/i.test(n) ? 'Bills' : /rent|society/i.test(n) ? 'Home' : /emi\b|loan/i.test(n) ? 'Loan' : /pharm|hospital|clinic|doctor/i.test(n) ? 'Health' : 'Other';
export const cash = (n: number, money: string) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: money, maximumFractionDigits: 0 }).format(n);
