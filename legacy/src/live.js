// Live kundli (transits over the birth chart), divisional charts, KP, Jaimini and yogas. Each system stays separate.
const Live = (() => {
  const A = typeof Astro !== 'undefined' ? Astro : require('./astro.js'), G = typeof Guide !== 'undefined' ? Guide : require('./guide.js');
  const NINE = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
  const DRISHTI = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [], Ketu: [] }; // BPHS 26, v2-5
  const ACT = { Sun:'puts a spotlight on', Moon:'stirs feelings about', Mars:'heats up and pushes', Mercury:'brings talk, messages and thought to', Jupiter:'expands and protects', Venus:'sweetens and softens', Saturn:'slows, tests and strengthens', Rahu:'magnifies and unsettles', Ketu:'loosens your grip on' };
  const ord = n => n + (['st','nd','rd'][n - 1] || 'th');

  function nextSign(name, ms) {
    const s0 = A.sign(A.positions(ms)[name]), step = name === 'Moon' ? 3600000 : 86400000; let t = ms;
    for (let i = 0; i < 1100; i++) { t += step; const s = A.sign(A.positions(t)[name]); if (s !== s0) return { t, sign: s }; }
    return null;
  }
  function read(natal, av, ms) {
    const pos = A.positions(ms), tr = Object.fromEntries(G.transits(natal, pos, av).map(t => [t.planet, t])), base = natal.asc ?? natal.moon, per = G.period(natal, ms).read;
    return NINE.map(p => {
      const lon = pos[p], s = A.sign(lon), house = A.houseFrom(s, A.sign(base));
      const speed = ((A.positions(ms + 43200000)[p] - A.positions(ms - 43200000)[p] + 540) % 360) - 180;
      const rules = natal.asc == null ? [] : G.LORD.map((l, i) => l === p ? A.houseFrom(i, A.sign(natal.asc)) : 0).filter(Boolean).sort((a, b) => a - b);
      const looks = (DRISHTI[p] || [7]).map(n => ((house + n - 2) % 12) + 1);
      const touches = NINE.map(q => {
        const h = A.houseFrom(A.sign(natal.p[q]), A.sign(base)), gap = Math.abs(((lon - natal.p[q] + 540) % 360) - 180);
        return h === house ? { q, how: gap < 5 ? `exactly over your birth ${q} (${gap.toFixed(1)}° apart)` : `in the same house as your birth ${q}` , close: gap < 5 } : looks.includes(h) ? { q, how: `aspects your birth ${q} in house ${h}` } : null;
      }).filter(Boolean);
      const role = per.findIndex(x => x.lord === p);
      return { planet: p, lon, sign: A.SIGNS[s], deg: `${Math.floor(lon % 30)}°${String(Math.floor(lon % 1 * 60)).padStart(2, '0')}′`, nak: A.NAKS[A.nak(lon)], pada: A.pada(lon), house, looks, rules, touches, speed, retro: speed < 0, role: role < 0 ? null : ['main dasha lord','sub-period lord','current sub-sub-period lord'][role], transit: tr[p], nature: natal.asc == null ? 0 : G.nature(natal.asc, p),
        why: `${p} is crossing your ${ord(house)} house, so it ${ACT[p]} ${G.HOUSES[house - 1]}.${rules.length ? ` It rules your ${rules.map(ord).join(' and ')} house, so it brings ${rules.map(r => G.HOUSES[r - 1]).join('; and ')} into the picture.` : ''}` };
    });
  }

  // Sixteen divisional charts (BPHS 6). s = sign 0-11, d = degrees in sign
  const odd = s => s % 2 === 0, by = (s, m, f, u) => [m, f, u][s % 3];
  const VARGA = {
    1: ['Whole life', s => s], 2: ['Wealth', (s, d) => odd(s) === d < 15 ? 4 : 3], 3: ['Siblings, courage', (s, d) => s + 4 * Math.floor(d / 10)], 4: ['Home, property', (s, d) => s + 3 * Math.floor(d / 7.5)],
    7: ['Children', (s, d) => s + (odd(s) ? 0 : 6) + Math.floor(d * 7 / 30)], 9: ['Marriage, dharma', (s, d) => s + by(s, 0, 8, 4) + Math.floor(d * 9 / 30)], 10: ['Career', (s, d) => s + (odd(s) ? 0 : 8) + Math.floor(d / 3)], 12: ['Parents', (s, d) => s + Math.floor(d / 2.5)],
    16: ['Vehicles, comforts', (s, d) => by(s, 0, 4, 8) + Math.floor(d * 16 / 30)], 20: ['Spiritual practice', (s, d) => by(s, 0, 8, 4) + Math.floor(d * 20 / 30)], 24: ['Education', (s, d) => (odd(s) ? 4 : 3) + Math.floor(d * 24 / 30)], 27: ['Strengths', (s, d) => [0, 3, 6, 9][s % 4] + Math.floor(d * 27 / 30)],
    30: ['Difficulties', (s, d) => odd(s) ? (d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6) : (d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7)], 40: ['Mother’s line', (s, d) => (odd(s) ? 0 : 6) + Math.floor(d * 40 / 30)], 45: ['Father’s line', (s, d) => by(s, 0, 4, 8) + Math.floor(d * 45 / 30)], 60: ['Finest detail', (s, d) => s + Math.floor(d * 2)],
  };
  const varga = (n, lon) => VARGA[n][1](A.sign(lon), lon % 30) % 12;

  // Krishnamurti ayanamsa is about 0.097° less than Lahiri. Sub lords split a nakshatra in dasha proportion.
  function kp(lon) {
    const x = A.norm(lon + .0967), span = 360 / 27, n = A.nak(x); let left = (x % span) / span * 120, i = 0;
    while (left >= A.DASHA[(n + i) % 9][1]) { left -= A.DASHA[(n + i) % 9][1]; i++; }
    return [G.LORD[A.sign(x)], A.DASHA[n % 9][0], A.DASHA[(n + i) % 9][0]];
  }
  const KARAKA = [['Atmakaraka','the self and its deepest lesson'],['Amatyakaraka','career and counsel'],['Bhratrikaraka','siblings and courage'],['Matrikaraka','mother and home'],['Putrakaraka','children and creativity'],['Gnatikaraka','rivals and obstacles'],['Darakaraka','spouse and partners']];
  const karakas = p => G.SEVEN.slice().sort((a, b) => p[b] % 30 - p[a] % 30).map((n, i) => [n, ...KARAKA[i]]);

  function yogas(natal) {
    const { p, asc } = natal, out = [], s = n => A.sign(p[n]), kendra = (a, b) => [1, 4, 7, 10].includes(A.houseFrom(a, b));
    if (asc != null) {
      for (const [n, name, own, gives] of [['Mars','Ruchaka',[0,7,9],'courage, stamina and leadership'],['Mercury','Bhadra',[2,5],'sharp intellect and speech'],['Jupiter','Hamsa',[8,11,3],'wisdom and good conduct'],['Venus','Malavya',[1,6,11],'charm, comfort and art'],['Saturn','Sasa',[9,10,6],'authority through discipline']])
        if (own.includes(s(n)) && kendra(s(n), A.sign(asc))) out.push([`${name} yoga`, `${n} is in its own or exalted sign in an angle from your lagna. It is linked with ${gives}.`, 'BPHS 75, v1-2']);
    }
    if (kendra(s('Jupiter'), s('Moon')) || (asc != null && kendra(s('Jupiter'), A.sign(asc)))) out.push(['Gaja Kesari, base condition met', 'Jupiter stands in an angle from your Moon or lagna. The text also asks for a benefic joining or aspecting Jupiter, and for Jupiter not to be debilitated, combust or in an enemy sign. Those strength checks are not made here, so treat it as possible.', 'BPHS 36']);
    if (s('Sun') === s('Mercury')) out.push(['Sun and Mercury together', 'Often called Budhaditya, linked with intelligence and communication.', 'Common tradition, not checked in a text']);
    return out;
  }
  return { NINE, read, nextSign, VARGA, varga, kp, karakas, yogas, ord };
})();
if (typeof module !== 'undefined') module.exports = Live;
