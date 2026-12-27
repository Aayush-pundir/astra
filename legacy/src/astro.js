// Planetary positions after Paul Schlyter's method (about 1-2 arcminutes), Moon after Meeus, Lahiri ayanamsa, Parashari basics.
const Astro = (() => {
  const R = Math.PI / 180;
  const sin = x => Math.sin(x * R), cos = x => Math.cos(x * R);
  const atan2 = (y, x) => Math.atan2(y, x) / R;
  const norm = x => ((x % 360) + 360) % 360;

  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const HINDI = ['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
  const NAKS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const DASHA = [['Ketu',7],['Venus',20],['Sun',6],['Moon',10],['Mars',7],['Rahu',18],['Jupiter',16],['Saturn',19],['Mercury',17]];
  const DAYLORD = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const HORA = ['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'];

  // ms is a UTC timestamp
  const jd = ms => ms / 86400000 + 2440587.5;
  const ayanamsa = ms => 23.85306 + (jd(ms) - 2451545) / 365.25 * 0.013969;

  function kepler(M, e) {
    let E = M + (e / R) * sin(M) * (1 + e * cos(M));
    for (let i = 0; i < 6; i++) E -= (E - (e / R) * sin(E) - M) / (1 - e * cos(E));
    return E;
  }
  function orbit(N, i, w, a, e, M) {
    const E = kepler(norm(M), e);
    const xv = a * (cos(E) - e), yv = a * Math.sqrt(1 - e * e) * sin(E);
    const v = atan2(yv, xv), r = Math.hypot(xv, yv), u = v + w;
    const x = r * (cos(N) * cos(u) - sin(N) * sin(u) * cos(i));
    const y = r * (sin(N) * cos(u) + cos(N) * sin(u) * cos(i));
    const z = r * sin(u) * sin(i);
    return { x, y, lon: norm(atan2(y, x)), lat: atan2(z, Math.hypot(x, y)), r };
  }
  const ELEMENTS = d => ({
    Mercury: [48.3313 + 3.24587e-5*d, 7.0047 + 5e-8*d, 29.1241 + 1.01444e-5*d, 0.387098, 0.205635 + 5.59e-10*d, 168.6562 + 4.0923344368*d],
    Venus:   [76.6799 + 2.4659e-5*d, 3.3946 + 2.75e-8*d, 54.891 + 1.38374e-5*d, 0.72333, 0.006773 - 1.302e-9*d, 48.0052 + 1.6021302244*d],
    Mars:    [49.5574 + 2.11081e-5*d, 1.8497 - 1.78e-8*d, 286.5016 + 2.92961e-5*d, 1.523688, 0.093405 + 2.516e-9*d, 18.6021 + 0.5240207766*d],
    Jupiter: [100.4542 + 2.76854e-5*d, 1.303 - 1.557e-7*d, 273.8777 + 1.64505e-5*d, 5.20256, 0.048498 + 4.469e-9*d, 19.895 + 0.0830853001*d],
    Saturn:  [113.6634 + 2.3898e-5*d, 2.4886 - 1.081e-7*d, 339.3939 + 2.97661e-5*d, 9.55475, 0.055546 - 9.499e-9*d, 316.967 + 0.0334442282*d],
  });

  // Moon after Meeus, "Astronomical Algorithms" ch. 47: [D, M, M', F, millionths of a degree]
  const MOON = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215]];
  function moonLongitude(d) {
    const T = (d - 1.5 + 66 / 86400) / 36525; // 66 s: dynamical minus universal time, close enough for 1980-2030
    const L = 218.3164477 + 481267.88123421*T, D = 297.8501921 + 445267.1114034*T, M = 357.5291092 + 35999.0502909*T;
    const m = 134.9633964 + 477198.8675055*T, F = 93.272095 + 483202.0175233*T, E = 1 - 0.002516*T;
    let sum = 3958*sin(119.75 + 131.849*T) + 1962*sin(L - F) + 318*sin(53.09 + 479264.29*T);
    for (const [a, b, c, f, k] of MOON) sum += k * E ** Math.abs(b) * sin(a*D + b*M + c*m + f*F);
    return norm(L + sum / 1e6);
  }

  function sunMoon(d) {
    const ws = 282.9404 + 4.70935e-5*d, es = 0.016709 - 1.151e-9*d, Ms = norm(356.047 + 0.9856002585*d);
    const s = orbit(0, 0, ws, 1, es, Ms);
    const N = 125.1228 - 0.0529538083*d;
    const moon = moonLongitude(d);
    return { s, moon, node: norm(N) };
  }

  // tropical geocentric longitudes
  function tropical(ms) {
    const d = jd(ms) - 2451543.5;
    const { s, moon, node } = sunMoon(d);
    const out = { Sun: s.lon, Moon: moon };
    const el = ELEMENTS(d);
    const Mj = norm(el.Jupiter[5]), Msa = norm(el.Saturn[5]);
    for (const name in el) {
      let p = orbit(...el[name]);
      if (name === 'Jupiter' || name === 'Saturn') {
        const c = name === 'Jupiter'
          ? -0.332*sin(2*Mj - 5*Msa - 67.6) - 0.056*sin(2*Mj - 2*Msa + 21) + 0.042*sin(3*Mj - 5*Msa + 21) - 0.036*sin(Mj - 2*Msa) + 0.022*cos(Mj - Msa) + 0.023*sin(2*Mj - 3*Msa + 52) - 0.016*sin(Mj - 5*Msa - 69)
          : 0.812*sin(2*Mj - 5*Msa - 67.6) - 0.229*cos(2*Mj - 4*Msa - 2) + 0.119*sin(Mj - 2*Msa - 3) + 0.046*sin(2*Mj - 6*Msa - 69) + 0.014*sin(Mj - 3*Msa + 32);
        const lon = p.lon + c, rr = p.r * cos(p.lat);
        p = { x: rr * cos(lon), y: rr * sin(lon) };
      }
      out[name] = norm(atan2(p.y + s.y, p.x + s.x));
    }
    out.Rahu = node;
    out.Ketu = norm(node + 180);
    return out;
  }
  // Uranus and Neptune: drawn in the sky only, no part in the Vedic reading
  function outer(ms, sidereal = true) {
    const d = jd(ms) - 2451543.5, { s } = sunMoon(d), el = ELEMENTS(d), Mj = norm(el.Jupiter[5]), Msa = norm(el.Saturn[5]), Mu = norm(142.5905 + 0.011725806*d), a = sidereal ? ayanamsa(ms) : 0;
    const u = orbit(74.0005 + 1.3978e-5*d, 0.7733 + 1.9e-8*d, 96.6612 + 3.0565e-5*d, 19.18171 - 1.55e-8*d, 0.047318 + 7.45e-9*d, Mu);
    const n = orbit(131.7806 + 3.0173e-5*d, 1.77 - 2.55e-7*d, 272.8461 - 6.027e-6*d, 30.05826 + 3.313e-8*d, 0.008606 + 2.15e-9*d, 260.2471 + 0.005995147*d);
    const lon = u.lon + 0.04*sin(Msa - 2*Mu + 6) + 0.035*sin(Msa - 3*Mu + 33) - 0.015*sin(Mj - Mu + 20), r = Math.hypot(u.x, u.y);
    return { Uranus: norm(atan2(r*sin(lon) + s.y, r*cos(lon) + s.x) - a), Neptune: norm(atan2(n.y + s.y, n.x + s.x) - a) };
  }
  function positions(ms, sidereal = true) {
    const t = tropical(ms), a = sidereal ? ayanamsa(ms) : 0;
    for (const k in t) t[k] = norm(t[k] - a);
    return t;
  }
  function retrograde(ms, name) {
    if (name === 'Rahu' || name === 'Ketu') return true;
    const a = tropical(ms - 43200000)[name], b = tropical(ms + 43200000)[name];
    return ((b - a + 540) % 360) - 180 < 0;
  }

  const obliquity = ms => 23.4393 - 3.563e-7 * (jd(ms) - 2451543.5);
  function ascendant(ms, lat, lon, sidereal = true) {
    const th = norm(280.46061837 + 360.98564736629 * (jd(ms) - 2451545) + lon), e = obliquity(ms);
    const asc = atan2(cos(th), -(sin(th) * cos(e) + Math.tan(lat * R) * sin(e)));
    return norm(asc - (sidereal ? ayanamsa(ms) : 0));
  }

  // sunrise and sunset (UTC ms) for a local calendar date
  function sunTimes(y, m, day, lat, lon, tz) {
    let noon = Date.UTC(y, m - 1, day, 12) - tz * 3600000, half = 6;
    for (let i = 0; i < 3; i++) {
      const sl = tropical(noon).Sun, e = obliquity(noon);
      const ra = norm(atan2(sin(sl) * cos(e), cos(sl)));
      const dec = Math.asin(sin(e) * sin(sl)) / R;
      const gm = norm(280.46061837 + 360.98564736629 * (jd(noon) - 2451545) + lon);
      noon -= (((gm - ra + 540) % 360) - 180) / 360.98564736629 * 86400000;
      const h = (sin(-0.833) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec));
      half = Math.acos(Math.max(-1, Math.min(1, h))) / R / 15;
    }
    return { rise: noon - half * 3600000, set: noon + half * 3600000, noon };
  }

  const sign = lon => Math.floor(lon / 30);
  const nak = lon => Math.floor(lon / (360 / 27));
  const pada = lon => Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
  const houseFrom = (s, ref) => ((s - ref + 12) % 12) + 1;

  function tithi(pos) {
    const t = Math.floor(norm(pos.Moon - pos.Sun) / 12) + 1;
    const names = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
    const name = t === 15 ? 'Purnima' : t === 30 ? 'Amavasya' : (t < 15 ? 'Shukla ' : 'Krishna ') + names[(t - 1) % 15];
    return { n: t, name, rikta: [4, 9, 14].includes(t % 15), phase: norm(pos.Moon - pos.Sun) };
  }

  function dasha(moonLon, birthMs) {
    const span = 360 / 27, n = nak(moonLon), done = (moonLon % span) / span;
    const year = 365.25 * 86400000;
    let start = birthMs - DASHA[n % 9][1] * done * year;
    const list = [];
    for (let i = 0; i < 10; i++) {
      const [lord, yrs] = DASHA[(n + i) % 9], end = start + yrs * year;
      const subs = []; let s = start;
      for (let j = 0; j < 9; j++) {
        const [sl, sy] = DASHA[(n + i + j) % 9], e = s + yrs * sy / 120 * year;
        subs.push({ lord: sl, start: s, end: e }); s = e;
      }
      list.push({ lord, start, end, subs }); start = end;
    }
    return list;
  }

  const TARA = [['Janma',-3],['Sampat',12],['Vipat',-11],['Kshema',9],['Pratyari',-9],['Sadhaka',12],['Vadha',-13],['Mitra',9],['Parama Mitra',7]];
  const clamp = x => Math.max(8, Math.min(97, Math.round(x)));

  // natal: { moon, asc } sidereal longitudes. A score is a rule-of-thumb blend of classical factors.
  function dayReading(natal, ms) {
    const p = positions(ms), ms0 = sign(natal.moon);
    const tara = TARA[(nak(p.Moon) - nak(natal.moon) + 27) % 9];
    const moonHouse = houseFrom(sign(p.Moon), ms0);
    const chandra = [1,3,6,7,10,11].includes(moonHouse) ? 11 : [4,8,12].includes(moonHouse) ? -13 : 0;
    const t = tithi(p);
    const slow = (name, good, w) => good.includes(houseFrom(sign(p[name]), ms0)) ? w : -w / 2;
    const gochar = slow('Jupiter', [2,5,7,9,11], 8) + slow('Saturn', [3,6,11], 6) + slow('Mars', [3,6,11], 5);
    const base = 55 + tara[1] + chandra + gochar + (t.rikta || t.n === 30 ? -8 : 0) + (t.n === 15 || t.n === 5 || t.n === 10 ? 5 : 0);
    const wd = new Date(ms).getUTCDay();
    // tanh keeps strong days apart instead of piling up at the cap
    const soft = x => clamp(50 + 47 * Math.tanh((x - 50) / 47));
    const area = (houses, days, karaka, goodHouses) => soft(base
      + (houses.includes(moonHouse) ? 12 : 0)
      + (days.includes(wd) ? 7 : 0)
      + (goodHouses.includes(houseFrom(sign(p[karaka]), ms0)) ? 6 : -3));
    return {
      score: clamp(base), tara: tara[0], taraGood: tara[1] > 0, moonHouse, tithi: t, pos: p,
      areas: {
        Career: area([1,10,6], [0,3,4], 'Sun', [3,6,10,11]),
        Money: area([2,11], [3,4,5], 'Jupiter', [2,5,7,9,11]),
        Love: area([5,7], [1,5], 'Venus', [1,2,3,4,5,8,9,11,12]),
        Health: area([1,6,3], [0,2,6], 'Mars', [3,6,11]),
      },
    };
  }

  function dayParts(y, m, d, lat, lon, tz) {
    const { rise, set, noon } = sunTimes(y, m, d, lat, lon, tz);
    const next = sunTimes(y, m, d + 1, lat, lon, tz).rise;
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const eighth = (set - rise) / 8;
    const seg = [8,2,7,5,6,4,3][wd] - 1;
    const first = HORA.indexOf(DAYLORD[wd]);
    const horas = Array.from({ length: 24 }, (_, i) => {
      const day = i < 12, len = day ? (set - rise) / 12 : (next - set) / 12;
      const start = day ? rise + i * len : set + (i - 12) * len;
      return { lord: HORA[(first + i) % 7], start, end: start + len };
    });
    return { rise, set, horas, rahu: [rise + seg * eighth, rise + (seg + 1) * eighth], abhijit: [noon - (set - rise) / 30, noon + (set - rise) / 30] };
  }

  return { SIGNS, HINDI, NAKS, DASHA, DAYLORD, norm, positions, outer, tropical, retrograde, ascendant, ayanamsa, sunTimes, sign, nak, pada, houseFrom, tithi, dasha, dayReading, dayParts };
})();
if (typeof module !== 'undefined') module.exports = Astro;
