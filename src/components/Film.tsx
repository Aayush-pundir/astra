'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import still from '@/art/scene/hero.webp';
import { useApp } from '@/lib/app';

const QUIET = '(prefers-reduced-motion: reduce)';
const listen = (f: () => void) => { const m = matchMedia(QUIET); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
/** The one-page claude.ai build has no files beside it, and people who save data should not pay for decoration. */
const barred = () => matchMedia(QUIET).matches || !!document.getElementById('astra') || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** The opening scene, filling its parent (which needs a position). A still picture always; the silent loop is fetched only when seen, and never in calm mode. */
export function Film({ className, priority }: { className?: string; priority?: boolean }) {
  const { prefs } = useApp(), no = useSyncExternalStore(listen, barred, () => true), off = no || prefs.calm;
  const mark = useRef<HTMLSpanElement>(null), film = useRef<HTMLVideoElement>(null), [seen, setSeen] = useState(false), [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  useEffect(() => {
    if (off || !mark.current) return;
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); film.current?.play().catch(() => {}); } else film.current?.pause(); });
    eye.observe(mark.current); return () => eye.disconnect();
  }, [off]);
  return (
    <><Image src={still} alt="" fill priority={priority} sizes="100vw" className={className} />
      <span ref={mark} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      {seen && !off && !failed && <video ref={film} src="/film/observatory.mp4" className={className} muted loop autoPlay playsInline disablePictureInPicture tabIndex={-1} aria-hidden="true" onPlaying={() => setReady(true)} onError={() => setFailed(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', visibility: ready ? 'visible' : 'hidden' }} />}</>
  );
}
