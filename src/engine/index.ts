import { astronomy } from './astronomy';
import { swiss } from './swiss';
import type { Ephemeris } from './types';
export * from './types';
export * from './vedic';
let loading: Promise<Ephemeris> | null = null;
/** Swiss Ephemeris first. If it cannot start, the stated fallback is used and the interface names it. */
export const loadEphemeris = () => (loading ??= swiss().catch((e) => { console.warn('Swiss Ephemeris did not start, using Astronomy Engine.', e); return astronomy(); }));
