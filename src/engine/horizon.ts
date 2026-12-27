import type { Ephemeris } from './types';
export const SEEN = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
export interface Spot { az: number; alt: number }
const R = Math.PI / 180, turn = (x: number) => ((x % 360) + 360) % 360;
/** Direction (degrees from true north, clockwise) and height of a point on the tropical zodiac of date. Meeus, Astronomical Algorithms, chapters 12, 13 and 22. No refraction, so a body at the horizon is drawn about half a degree low. */
export function spot(ms: number, lon: number, lat: number, place: { lat: number; lon: number }, moon = false): Spot {
  const d = ms / 864e5 + 2440587.5 - 2451545, t = d / 36525, e = (23.4392911 - 0.0130042 * t) * R, l = lon * R, b = lat * R, p = place.lat * R;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)), h = turn(280.46061837 + 360.98564736629 * d + place.lon) * R - ra;
  const alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(h)), az = Math.atan2(-Math.cos(dec) * Math.sin(h), Math.sin(dec) * Math.cos(p) - Math.cos(dec) * Math.cos(h) * Math.sin(p));
  /* The Moon is near enough that standing on the surface lowers it by up to a degree. */
  return { az: turn(az / R), alt: alt / R - (moon ? 0.95 * Math.cos(alt) : 0) };
}
export const horizon = (eph: Ephemeris, ms: number, place: { lat: number; lon: number }) => Object.fromEntries(SEEN.map((n) => { const b = eph.body(ms, n, 'mean'); return [n, spot(ms, b.lon, b.lat, place, n === 'Moon')]; })) as Record<(typeof SEEN)[number], Spot>;
export const WAY = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
export const wayOf = (az: number) => WAY[Math.round(turn(az) / 45) % 8];
/** Which way the top of the phone points. Safari gives a heading; other browsers give an angle that counts the other way. */
export function heading(e: { alpha: number | null; absolute?: boolean; webkitCompassHeading?: number }, screen = 0): number | null {
  if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) return turn(e.webkitCompassHeading + screen); return e.absolute && e.alpha !== null ? turn(360 - e.alpha + screen) : null;
}
