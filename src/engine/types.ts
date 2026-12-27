export const NINE = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const;
export const SEVEN = NINE.slice(0, 7) as readonly Graha[];
export type Graha = (typeof NINE)[number];
export type BodyName = Graha | 'Uranus' | 'Neptune' | 'Pluto';
export type Planet = 'Mercury' | 'Venus' | 'Earth' | 'Mars' | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune';
export type Ayanamsa = 'lahiri' | 'raman' | 'krishnamurti';

export interface Settings { ayanamsa: Ayanamsa; node: 'mean' | 'true'; dashaYear: 365.25 | 365.2422 | 360 }
export const DEFAULTS: Settings = { ayanamsa: 'lahiri', node: 'mean', dashaYear: 365.25 };

export interface Place { name: string; lat: number; lon: number; zone: string }
export interface Birth { name: string; date: string; time: string | null; certainty: 'exact' | 'about' | 'unknown'; place: Place; /** which of two repeated clock times, when clocks went back */ fold?: 0 | 1 }

/** The only door to astronomy. Tropical, geocentric, apparent, true equinox of date, degrees. Times are Unix milliseconds, UT. */
export interface Ephemeris {
  id: 'swiss' | 'astronomy'; label: string; version: string; accuracy: string;
  body(ms: number, name: BodyName, node: Settings['node']): { lon: number; lat: number; speed: number };
  /** Heliocentric ecliptic position, distance in astronomical units. For the picture of the solar system only. */
  helio(ms: number, name: Planet): { lon: number; lat: number; r: number };
  ayanamsa(ms: number, mode: Ayanamsa): number;
  ascendant(ms: number, lat: number, lon: number): number;
  /** Placidus cusps 1 to 12 (or Regiomontanus, for old horary), or null where they do not exist (polar circles) or are not supported. */
  placidus(ms: number, lat: number, lon: number, system?: 'P' | 'R'): number[] | null;
  /** First sunrise or sunset after ms: upper limb, with refraction. Null when the Sun does not rise or set. */
  sun(ms: number, lat: number, lon: number, event: 'rise' | 'set' | 'noon'): number | null;
}
export const norm = (x: number) => ((x % 360) + 360) % 360;
export const DAY = 86400000;
