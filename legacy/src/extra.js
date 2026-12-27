// Yogini dasha, Sade Sati, the two common doshas and numerology. Shown separately, never part of the daily score.
const Extra = (() => {
  const A = typeof Astro !== 'undefined' ? Astro : require('./astro.js');
  const YOGINI = [['Mangala','Moon',1,'fresh starts and good news'],['Pingala','Sun',2,'effort and recognition'],['Dhanya','Jupiter',3,'learning, money and helpers'],['Bhramari','Mars',4,'movement and hard work'],['Bhadrika','Mercury',5,'friends, trade and skill'],['Ulka','Saturn',6,'pressure that asks for patience'],['Siddha','Venus',7,'success and comfort'],['Sankata','Rahu',8,'tests that need a steady head']];
  const YEAR = 365.25 * 86400000;
  function yogini(moon, birth) {
    const span = 360 / 27, n = A.nak(moon), first = (n + 1 + 3 + 7) % 8, out = [];
    let start = birth - YOGINI[first][2] * (moon % span) / span * YEAR;
    for (let i = 0; i < 24; i++) {
      const k = (first + i) % 8, [name, lord, yrs, theme] = YOGINI[k], end = start + yrs * YEAR, subs = []; let s = start;
      for (let j = 0; j < 8; j++) { const y = YOGINI[(k + j) % 8], e = s + yrs * y[2] / 36 * YEAR; subs.push({ name: y[0], theme: y[3], start: s, end: e }); s = e; }
      out.push({ name, lord, theme, start, end, subs }); start = end;
    }
    return out;
  }
  // Saturn over the 12th, 1st and 2nd sign from the birth Moon
  function sadeSati(moon, from, to) {
    const DAY = 86400000, at = t => { const h = A.houseFrom(A.sign(A.positions(t).Saturn), A.sign(moon)); return { 12: 'Rising', 1: 'Peak', 2: 'Setting' }[h] || null; };
    const edge = (a, b, p) => { while (b - a > DAY / 24) { const m = (a + b) / 2; at(m) === p ? a = m : b = m; } return b; };
    const out = []; let p = at(from), s = from;
    for (let t = from + 6 * DAY; t <= to; t += 6 * DAY) { const q = at(t); if (q !== p) { const e = edge(t - 6 * DAY, t, p); if (p) out.push({ phase: p, start: s, end: e }); p = q; s = e; } }
    if (p) out.push({ phase: p, start: s, end: to });
    return out;
  }
  function doshas({ p, asc }) {
    const bad = [1, 4, 7, 8, 12], h = ref => A.houseFrom(A.sign(p.Mars), A.sign(ref)), out = [];
    const l = asc == null ? null : h(asc), m = h(p.Moon), yes = [l != null && bad.includes(l) && 'lagna', bad.includes(m) && 'Moon'].filter(Boolean);
    out.push(['Mangal dosha', yes.length ? `Present from your ${yes.join(' and ')}` : 'Not present', `Mars is in house ${l == null ? '' : `${l} from your lagna and `}${m} from your Moon. Houses 1, 4, 7, 8 and 12 count. Some schools add 2. It is a matching convention, not a verdict on marriage.`]);
    const side = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].filter(n => A.norm(p[n] - p.Rahu) < 180).length;
    out.push(['Kaal Sarp', side === 0 || side === 7 ? 'Present' : 'Not present', `${side} of 7 planets are on one side of the Rahu and Ketu line. It needs all 7. This is a later tradition; I did not find it in the BPHS parts read.`]);
    return out;
  }
  const red = x => { while (x > 9) x = String(x).split('').reduce((a, c) => a + +c, 0); return x; };
  const CHALDEAN = Object.fromEntries(['AIJQY','BKR','CGLS','DMT','EHNX','UVW','OZ','FP'].flatMap((s, i) => [...s].map(c => [c, i + 1])));
  const TRAIT = ['','leading and starting','feeling and partnership','learning and expression','structure and unusual paths','talk, travel and change','care, beauty and home','study and inner life','discipline and slow success','courage and service'];
  function numbers(me) {
    const [y, m, d] = me.date.split('-').map(Number), L = me.name.toUpperCase().replace(/[^A-Z]/g, ''), sum = f => [...L].reduce((a, c) => a + f(c), 0);
    const out = [['Birth number', red(d), 'from the day you were born'], ['Life path', red(red(y) + red(m) + red(d)), 'from your full birth date']];
    if (L) out.push(['Name, Chaldean', red(sum(c => CHALDEAN[c])), `letters add to ${sum(c => CHALDEAN[c])}`], ['Name, Pythagorean', red(sum(c => (c.charCodeAt(0) - 65) % 9 + 1)), `letters add to ${sum(c => (c.charCodeAt(0) - 65) % 9 + 1)}`]);
    return out.map(r => [...r, TRAIT[r[1]]]);
  }
  return { YOGINI, yogini, sadeSati, doshas, numbers };
})();
if (typeof module !== 'undefined') module.exports = Extra;
