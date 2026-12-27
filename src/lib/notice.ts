import { addDays } from '@/engine/time';
import { alive, type Book } from './records';
export interface Seen { text: string; from: string; step: string; key: string }
/** Things the records show over two weeks. Each needs enough days, says how many it used, and claims no cause and no illness. */
export function notice(book: Book, today: string): Seen[] {
  const out: Seen[] = [], days = (n: number, end = today) => Array.from({ length: n }, (_, i) => addDays(end, -i)), two = new Set(days(14)), week = new Set(days(7)), before = new Set(days(7, addDays(today, -7)));
  const nights = alive(book, 'sleep').filter((s) => two.has(s.day!)), short = nights.filter((s) => s.data.minutes < 420); if (nights.length >= 7 && short.length * 2 > nights.length) out.push({ key: 'short', text: `Sleep was under 7 hours on ${short.length} of ${nights.length} logged nights.`, from: 'Sleep, last 14 days', step: 'Start winding down 30 minutes earlier tonight.' });
  const put = alive(book, 'task').filter((t) => t.data.state === 'open' && t.data.from.length >= 3); if (put.length) out.push({ key: 'moved', text: `${put.length} open ${put.length === 1 ? 'task has' : 'tasks have'} been moved three times or more.`, from: 'Tasks', step: 'Make it smaller, give it a time, or drop it.' });
  const busy = [...week].filter((d) => alive(book, 'task').filter((t) => t.day === d && t.data.state === 'done').length + alive(book, 'event').filter((e) => e.day === d).length >= 7); if (busy.length >= 4) out.push({ key: 'busy', text: `${busy.length} of the last 7 days held seven or more finished tasks and fixed items.`, from: 'Tasks and fixed items', step: 'Keep one evening free this week.' });
  const move = (s: Set<string>) => alive(book, 'move').filter((m) => s.has(m.day!)).reduce((a, m) => a + m.data.minutes, 0), was = move(before), now = move(week); if (was >= 60 && now * 2 < was) out.push({ key: 'move', text: `Movement was ${now} minutes in the last 7 days and ${was} in the 7 before.`, from: 'Movement', step: 'A ten-minute walk today is enough to start again.' });
  const learn = (s: Set<string>) => alive(book, 'study').filter((x) => s.has(x.day!)).reduce((a, x) => a + x.data.minutes, 0), lw = learn(before), ln = learn(week); if (lw >= 60 && ln * 2 < lw) out.push({ key: 'learn', text: `Study was ${ln} minutes in the last 7 days and ${lw} in the 7 before.`, from: 'Learning', step: 'Pick one card or ten pages.' });
  return out;
}
