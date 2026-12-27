'use client';
import Link from 'next/link';
/** Pages that answer the same question sit behind one row of links. Each keeps its own address, so old links and bookmarks still open the right page. */
export const HUBS: { name: string; pages: [string, string][] }[] = [
  { name: 'Timing pages', pages: [['/timing', 'Running now'], ['/timeline', 'All periods'], ['/systems', 'Other methods']] },
  { name: 'Ways to ask', pages: [['/astrologer', 'By subject'], ['/ask', 'Chat'], ['/prashna', 'Question chart']] },
  { name: 'Checking pages', pages: [['/proof', 'Tests'], ['/forecasts', 'Locked forecasts'], ['/patterns', 'Your patterns']] },
];
export const hubOf = (path: string) => HUBS.find((h) => h.pages.some(([p]) => p === path));
export function Hub({ path }: { path: string }) {
  const hub = hubOf(path); if (!hub) return null;
  return <nav className="hub" aria-label={hub.name}>{hub.pages.map(([href, name]) => <Link key={href} href={href} aria-current={href === path ? 'page' : undefined}>{name}</Link>)}</nav>;
}
