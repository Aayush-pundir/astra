'use client';
import { useEffect } from 'react';
/** Keeps the pages and the ephemeris on the device, so logging and charts work without a network. */
export function Offline() {
  useEffect(() => { if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((r) => { const seen = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin)); r.active?.postMessage(seen); }).catch(() => { /* the app works online without it */ }); }, []);
  return null;
}
