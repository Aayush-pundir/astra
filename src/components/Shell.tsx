'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Hub, hubOf } from '@/components/Hub';
import { Language } from '@/components/Language';
import { Button, Skeleton, StateNote } from '@/components/ui';
import { useLoad, type SyncState } from '@/lib/app';

const ICON: Record<string, string> = {
  proof: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM9.7 12l1.7 1.7 3-3.2', question: 'M5 5h14v10h-8l-4 4v-4H5ZM12 7.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8Z', match: 'M9 6a6 6 0 1 0 0 12A6 6 0 0 0 9 6ZM15 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z', muhurta: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 12l5-5M12 3v2M21 12h-2M12 21v-2M3 12h2',
  today: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 12V8M12 1.8v1.6M12 20.6v1.6M1.8 12h1.6M20.6 12h1.6', chart: 'M3.5 3.5h17v17h-17ZM3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5l8.5 8.5-8.5 8.5L3.5 12Z',
  log: 'M12 5v14M5 12h14', sky: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM2 15.5C4 19 12 17 17 13s6-8 4-9.5-9 1.5-14 5.5-6 5-5 6.5Z', ask: 'M4 5h16v11H11l-5 4v-4H4Z',
  insights: 'M4 20V10M10 20V4M16 20v-8M21 20H3', timeline: 'M3 7h9M3 12h15M3 17h6M15 7h6M12 17h9', journal: 'M6 3h12v18H6ZM9 8h6M9 12h6', patterns: 'M3 17l5-6 4 3 4-7 5 5M3 21h18', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4', systems: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', moon: 'M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5Z', work: 'M3.5 8h17v11h-17ZM9 8V5h6v3M3.5 13h17', days: 'M4 5.5h16v14H4ZM4 10h16M8.5 3v4M15.5 3v4', direction: 'M12 3v18M12 5h7l2 2.5-2 2.500h-7M12 11H5l-2 2.500L5 16h7', learn: 'M3 9l9-4 9 4-9 4ZM7 11v5c3 2 7 2 10 0v-5', money: 'M4 7h16v11H4ZM4 11h16M15 15h2', vault: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6', notes: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21', people: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 19c0-4 12-4 12 0M16 6a2.5 2.5 0 1 1 0 5M17 14c3 0 4 2 4 4', trips: 'M12 3a6 6 0 0 0-6 6c0 4 6 12 6 12s6-8 6-12a6 6 0 0 0-6-6ZM12 7.500v3', health: 'M3 12h4l2-6 4 12 2-6h6', inbox: 'M4 13 6 5h12l2 8v6H4ZM4 13h5l1 2h4l1-2h5', forecasts: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3', study: 'M4 4h16v16H4ZM8 9h8M8 13h8M8 17h4', library: 'M5 4h4v16H5ZM10 4h4v16h-4ZM16 5l3.5-1 2 15-3.5 1Z', more: 'M5 7h14M5 12h14M5 17h14', astrologer: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.200-5.800L4 11l5.800-2.200ZM19 16v5M16.5 18.500h5', birthtime: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2', close: 'M6 6l12 12M18 6 6 18',
};
export const Icon = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="icon"><path d={ICON[name]} /></svg>;
const MAIN = [['/', 'today', 'Today'], ['/charts', 'chart', 'Kundli'], ['/sky', 'sky', 'Sky'], ['/timing', 'timeline', 'Timing'], ['/astrologer', 'ask', 'Ask']];
/** Ask starts from the subjects, with chat beside it. In the groups, astrology comes first and daily tools after. Timeline, Other methods, Ask a question, Forecast check and Patterns open from the row of links on Timing, Ask and Does it work. */
const GROUPS: [string, string[][]][] = [
  ['Your astrologer', [['/muhurta', 'muhurta', 'Pick a time (Muhurat)'], ['/match', 'match', 'Two charts (Kundli Milan)'], ['/birthtime', 'birthtime', 'Birth time'], ['/proof', 'proof', 'Does it work?']]],
  ['Astrology', [['/lessons', 'learn', 'Learn astrology'], ['/insights', 'insights', 'Why today'], ['/study', 'study', 'Study your chart'], ['/moon-sign', 'moon', 'Moon sign'], ['/library', 'library', 'Library']]],
  ['Keep', [['/log', 'log', 'Log'], ['/journal', 'journal', 'Journal'], ['/people', 'people', 'People'], ['/notes', 'notes', 'Notes, search'], ['/vault', 'vault', 'Documents']]],
  ['Plan', [['/inbox', 'inbox', 'Needs a look'], ['/calendar', 'days', 'Calendar'], ['/work', 'work', 'Work'], ['/direction', 'direction', 'Direction'], ['/learn', 'patterns', 'Learn and work'], ['/money', 'money', 'Money'], ['/trips', 'trips', 'Trips']]],
  ['Look back', [['/days', 'days', 'Past days'], ['/health', 'health', 'Body numbers']]],
  ['', [['/settings', 'settings', 'Settings']]],
];
export const syncWords = ({ state, label }: SyncState) => ({ off: 'Saved on this device', connecting: `Saved here. Connecting to ${label}`, synced: `Saved here and in ${label}`, waiting: 'Saved here. Waiting to send a copy', offline: 'Offline. Saved here, will send later', failed: `Saved here. ${label[0]?.toUpperCase()}${label.slice(1)} did not answer` })[state];

function Bar() {
  const s = useLoad(); if (s.at !== 'ready') return null; const { sample, storage, sync, engine } = s.app;
  return <div className="notes">
    {sample && <Link href="/welcome" className="sample"><b>Sample chart</b><span>Invented person. <u>Add yours</u></span></Link>}
    {storage === 'memory' && <p><b>Not being saved.</b> This browser refused storage, so entries last until you close the page.</p>}
    {engine.eph.id !== 'swiss' && <p><b>Backup calculation in use.</b> Swiss Ephemeris could not start. Positions come from Astronomy Engine, {engine.eph.accuracy}.</p>}
    {['waiting', 'offline', 'failed'].includes(sync.state) && <p role="status">{syncWords(sync)}.</p>}
  </div>;
}
function Undo() {
  const s = useLoad(), undo = s.at === 'ready' ? s.app.undo : null, [gone, setGone] = useState<object | null>(null);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setGone(undo), 9000); return () => clearTimeout(t); }, [undo]);
  return <div className="undo" role="status">{undo && undo !== gone && <><span>{undo.label}</span><Button look="quiet" onClick={undo.run}>Undo</Button></>}</div>;
}
/** The language can be changed once the saved settings are read. */
const Words = () => (useLoad().at === 'ready' ? <Language /> : null);
/** Holds the page until the calculation and the saved records are ready. */
function Gate({ children }: { children: ReactNode }) {
  const s = useLoad();
  if (s.at === 'ready') return <>{children}</>;
  if (s.at === 'loading') return <div className="page"><h1>Astra</h1><p className="muted">Loading the ephemeris and your records.</p><Skeleton lines={4} /></div>;
  return <div className="page"><h1>Astra could not start</h1><StateNote state="failed" title={s.why} action={<Button onClick={() => location.reload()}>Try again</Button>}>Your saved records were not changed.</StateNote></div>;
}
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), [open, setOpen] = useState(false), sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = sheet.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  // The page itself is marked "page". A tab whose hub holds the page is marked too, unless the page has its own line.
  const here = (href: string) => (href === '/sky' && path.startsWith('/planets')) || hubOf(path)?.pages[0][0] === href;
  const link = ([href, icon, text]: string[], done?: () => void) => <Link key={href} href={href} aria-current={href === path ? 'page' : here(href) ? 'true' : undefined} onClick={done}><Icon name={icon} /><span>{text}</span></Link>;
  if (path === '/welcome') return <main id="main" className="bare"><Gate>{children}</Gate></main>;
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <header className="top"><Link href="/" className="brand" aria-label="Astra, home"><Mark />Astra</Link><button type="button" className="menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="more" /><span>More</span></button></header>
      <nav className="rail" aria-label="Main"><Link href="/" className="brand" aria-label="Astra, home"><Mark /><span>Astra</span></Link>{MAIN.map((l) => link(l))}{GROUPS.map(([g, l]) => <div key={g || 'end'} className="nav-group" role={g ? 'group' : undefined} aria-label={g || undefined}>{g && <small aria-hidden="true">{g}</small>}{l.map((x) => link(x))}</div>)}</nav>
      <main id="main" tabIndex={-1}><Bar /><Hub path={path} /><Gate>{children}</Gate></main>
      <Undo />
      <nav className="tabs" aria-label="Main, phone">{MAIN.map((l) => link(l))}</nav>
      <dialog ref={sheet} className="sheet" aria-label="More pages" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div><button type="button" className="menu" onClick={() => setOpen(false)}><Icon name="close" /><span>Close</span></button><Words />{GROUPS.map(([g, l]) => <section key={g || 'end'} className="nav-group" aria-label={g || 'More'}>{g && <h2>{g}</h2>}{l.map((x) => link(x, () => setOpen(false)))}</section>)}</div>
      </dialog>
    </>
  );
}
/** Mark: a sighting ring with one body on it. */
export const Mark = () => <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className="mark"><circle cx="16" cy="16" r="11" /><path d="M16 1v6M16 25v6M1 16h6M25 16h6" /><circle cx="23.8" cy="8.2" r="2.6" className="fill" /></svg>;
