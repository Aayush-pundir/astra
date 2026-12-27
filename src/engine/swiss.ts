import SwissEph from 'swisseph-wasm';
import { norm, type Ayanamsa, type BodyName, type Ephemeris } from './types';

const ID: Record<BodyName, number> = { Sun: 0, Moon: 1, Mercury: 2, Venus: 3, Mars: 4, Jupiter: 5, Saturn: 6, Uranus: 7, Neptune: 8, Pluto: 9, Rahu: 10, Ketu: 10 };
const MODE: Record<Ayanamsa, number> = { lahiri: 1, raman: 3, krishnamurti: 5 };
const FILES = 2, SPEED = 256, jd = (ms: number) => ms / 86400000 + 2440587.5, unix = (j: number) => Math.round((j - 2440587.5) * 86400000);

/** Swiss Ephemeris compiled to WebAssembly, with its own data files (1800 to 2399). Runs on the device. */
export async function swiss(): Promise<Ephemeris> {
  const s = new SwissEph(); await s.initSwissEph();
  return {
    id: 'swiss', label: 'Swiss Ephemeris', version: s.version(), accuracy: 'within 1 arcsecond of JPL for the planets',
    body(ms, name, node) {
      const { xx, retflag } = s.calc_ut_ex(jd(ms), name === 'Rahu' || name === 'Ketu' ? (node === 'true' ? 11 : 10) : ID[name], FILES | SPEED);
      if (!(retflag & FILES)) throw new RangeError('This date is outside the ephemeris files (1800 to 2399).');
      return name === 'Ketu' ? { lon: norm(xx[0] + 180), lat: -xx[1], speed: xx[3] } : { lon: xx[0], lat: xx[1], speed: xx[3] };
    },
    helio(ms, name) { const { xx } = s.calc_ut_ex(jd(ms), name === 'Earth' ? 14 : ID[name], FILES | 8); return { lon: xx[0], lat: xx[1], r: xx[2] }; },
    ayanamsa(ms, mode) {
      s.set_sid_mode(MODE[mode], 0, 0);
      const r = s.get_ayanamsa_ex_ut(jd(ms), FILES); // includes nutation, as the apparent longitudes do
      if (r === null) throw new Error('Ayanamsa could not be calculated.');
      return r;
    },
    ascendant: (ms, lat, lon) => s.houses(jd(ms), lat, lon, 'W').ascmc[0],
    placidus(ms, lat, lon, system = 'P') {
      if (Math.abs(lat) >= 66) return null; // Swiss Ephemeris would switch to Porphyry without saying so
      return Array.from(s.houses(jd(ms), lat, lon, system).cusps).slice(1, 13);
    },
    sun(ms, lat, lon, event) {
      const r = s.rise_trans(jd(ms), 0, '', FILES, { rise: 1, set: 2, noon: 4 }[event], [lon, lat, 0], 1013.25, 15);
      return r && r[0] > 0 ? unix(r[0]) : null;
    },
  };
}
