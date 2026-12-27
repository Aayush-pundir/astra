import * as A from 'astronomy-engine';
import { DAY, norm, type Ayanamsa, type Ephemeris } from './types';

/** Mean ayanamsa at J2000 as used by Swiss Ephemeris, degrees. Moved by IAU 2006 precession, plus nutation. */
const J2000: Record<Ayanamsa, number> = { lahiri: 23.857092, raman: 22.410791, krishnamurti: 23.76024 };
const R = Math.PI / 180, time = (ms: number) => A.MakeTime(new Date(ms));

/** Independent method, MIT licence. Used to cross-check, and as a stated fallback where WebAssembly cannot run. */
export function astronomy(): Ephemeris {
  const lonOf = (ms: number, name: string): [number, number] => {
    const t = time(ms);
    if (name === 'Rahu' || name === 'Ketu') {
      const T = t.tt / 36525, mean = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 + A.e_tilt(t).dpsi / 3600;
      return [norm(name === 'Rahu' ? mean : mean + 180), 0];
    }
    if (name === 'Sun') { const s = A.SunPosition(t); return [s.elon, s.elat]; }
    if (name === 'Moon') { const m = A.EclipticGeoMoon(t); return [m.lon, m.lat]; }
    const e = A.Ecliptic(A.GeoVector(name as A.Body, t, true)); return [e.elon, e.elat];
  };
  return {
    id: 'astronomy', label: 'Astronomy Engine', version: '2.1.19', accuracy: 'within about 1 arcminute',
    body(ms, name, node) {
      if (node === 'true' && (name === 'Rahu' || name === 'Ketu')) throw new Error('The true node needs Swiss Ephemeris.');
      const [lon, lat] = lonOf(ms, name), h = 1800000;
      return { lon, lat, speed: ((norm(lonOf(ms + h, name)[0] - lonOf(ms - h, name)[0] + 180) - 180) * DAY) / (2 * h) };
    },
    helio(ms, name) { const e = A.Ecliptic(A.HelioVector(name as A.Body, time(ms))); return { lon: e.elon, lat: e.elat, r: e.vec.Length() }; },
    ayanamsa(ms, mode) { const t = time(ms), T = t.tt / 36525; return J2000[mode] + (5028.796195 * T + 1.1054348 * T * T) / 3600 + A.e_tilt(t).dpsi / 3600; },
    ascendant(ms, lat, lon) {
      const t = time(ms), th = (A.SiderealTime(t) * 15 + lon) * R, e = A.e_tilt(t).tobl * R;
      return norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(lat * R) * Math.sin(e))) / R);
    },
    placidus: () => null,
    sun(ms, lat, lon, event) {
      const o = new A.Observer(lat, lon, 0), start = time(ms);
      const r = event === 'noon' ? A.SearchHourAngle(A.Body.Sun, o, 0, start).time : A.SearchRiseSet(A.Body.Sun, o, event === 'rise' ? 1 : -1, start, 2);
      return r ? r.date.getTime() : null;
    },
  };
}
