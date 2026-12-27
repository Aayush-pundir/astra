// Full-chart guidance. Every factor carries its source so the app can show why a day scored as it did.
// PD = Phaladeepika ch. 26 (verse), BPHS = Brihat Parashara Hora Shastra (chapter). Wording is our own paraphrase.
const Guide = (() => {
  const A = typeof Astro !== 'undefined' ? Astro : require('./astro.js');
  const SEVEN = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];

  // Houses that earn a bindu, counted from Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna (BPHS 66)
  const BAV = {
    Sun: ['1 2 4 7 8 9 10 11','3 6 10 11','1 2 4 7 8 9 10 11','3 5 6 9 10 11 12','5 6 9 11','6 7 12','1 2 4 7 8 9 10 11','3 4 6 10 11 12'],
    Moon: ['3 6 7 8 10 11','1 3 6 7 10 11','2 3 5 6 9 10 11','1 3 4 5 7 8 10 11','1 4 7 8 10 11 12','3 4 5 7 9 10 11','3 5 6 11','3 6 10 11'],
    Mars: ['3 5 6 10 11','3 6 11','1 2 4 7 8 10 11','3 5 6 11','6 10 11 12','6 8 11 12','1 4 7 8 9 10 11','1 3 6 10 11'],
    Mercury: ['5 6 9 11 12','2 4 6 8 10 11','1 2 4 7 8 9 10 11','1 3 5 6 9 10 11 12','6 8 11 12','1 2 3 4 5 8 9 11','1 2 4 7 8 9 10 11','1 2 4 6 8 10 11'],
    Jupiter: ['1 2 3 4 7 8 9 10 11','2 5 7 9 11','1 2 4 7 8 10 11','1 2 4 5 6 9 10 11','1 2 3 4 7 8 10 11','2 5 6 9 10 11','3 5 6 12','1 2 4 5 6 7 9 10 11'],
    Venus: ['8 11 12','1 2 3 4 5 8 9 11 12','3 5 6 9 11 12','3 5 6 9 11','5 8 9 10 11','1 2 3 4 5 8 9 10 11','3 4 5 8 9 10 11','1 2 3 4 5 8 9 11'],
    Saturn: ['1 2 4 7 8 10 11','3 6 11','3 5 6 10 11 12','6 8 9 10 11 12','5 6 11 12','6 11 12','3 5 6 11','1 3 4 6 10 11'],
  };
  function ashtakavarga(natal) {
    const from = [...SEVEN.map(p => A.sign(natal.p[p])), A.sign(natal.asc)], bav = {}, sav = Array(12).fill(0);
    for (const p of SEVEN) {
      bav[p] = Array(12).fill(0);
      BAV[p].forEach((hs, i) => hs.split(' ').forEach(h => { const s = (from[i] + +h - 1) % 12; bav[p][s]++; sav[s]++; }));
    }
    return { bav, sav };
  }

  // Favourable house from the natal Moon -> house that obstructs it (PD v3-v8). Rahu and Ketu follow the Sun (v2).
  const GOOD = {
    Sun: { 3:9, 6:12, 10:4, 11:5 }, Moon: { 1:5, 3:9, 6:12, 7:2, 10:4, 11:8 }, Mars: { 3:12, 6:9, 11:5 },
    Mercury: { 2:5, 4:3, 6:9, 8:1, 10:8, 11:12 }, Jupiter: { 2:12, 5:4, 7:3, 9:10, 11:8 },
    Venus: { 1:8, 2:7, 3:1, 4:10, 5:9, 8:5, 9:11, 11:3, 12:6 }, Saturn: { 3:12, 6:9, 11:5 },
    Rahu: { 3:0, 6:0, 10:0, 11:0 }, Ketu: { 3:0, 6:0, 10:0, 11:0 },
  };
  const EXEMPT = { Sun: 'Saturn', Saturn: 'Sun', Moon: 'Mercury', Mercury: 'Moon' };
  const VERSE = { Sun:'9-11', Moon:'12', Mars:'13-16', Mercury:'17', Jupiter:'18-20', Venus:'21', Saturn:'22-23', Rahu:'24', Ketu:'2' };
  // Practical paraphrases of the house effects, houses 1-12 from the Moon
  const EFFECT = {
    Sun: ['tiring, so pace yourself','watch spending and promises','fresh position, confidence and health','rest and home need care','the mind is restless, avoid arguments','obstacles clear, rivals step back','travel and strain, stay humble','keep clear of quarrels with authority','pride can cost you, keep a low profile','a big task gets completed','recognition and gains','expenses and friction with friends'],
    Moon: ['a fresh, fortunate start','money slips easily, hold back','efforts succeed','unease, stay close to home','low mood, be kind to yourself','health and energy recover','happiness with people','surprises, keep plans flexible','tiredness, slow down','wishes get fulfilled at work','joy and gains','spending and rest'],
    Mars: ['irritable energy, cool down first','harsh words cost money','bold effort wins','restless at home','heat in relationships, pause before replying','rivals retreat, strong for effort','friction with a partner','drive and spend carefully','low stamina, avoid ego fights','overwork risk','gains, property and drive','hidden drains on energy and cash'],
    Mercury: ['think before you spend','money through skill and speech','be careful whom you trust with words','income and comfort at home','misunderstandings with loved ones','success in study and work','talks go sideways, write things down','unexpected gain','small hurdles in plans','work and happiness flow','prosperity and good news','keep sensitive matters private'],
    Jupiter: ['expensive changes, plan them','money, family warmth and respected words','obstacles to position, be patient','family matters weigh on you','good company, learning and support','rivals and health need care','partnerships and happy travel','tiring journeys, save money','prosperity and wisdom in all things','guard your position and savings','gains, honour and children','worry over property and spending'],
    Venus: ['enjoyment and charm','money and comfort','prosperity','friends and happiness','creativity and love','avoid social slip-ups','relationship strain','gains','happiness and grace','quarrels over small things','safety and comfort','pleasant gains'],
    Saturn: ['heavy, slow, needs patience','protect money and family peace','job strength, support and income','home and comforts feel stretched','decisions feel cloudy','steady all-round success','distance and travel','losses if careless, keep routines','delays, hold to your values','extra responsibility at work','gains and honour through hard work','effort without quick return'],
    Rahu: ['confusion about yourself','watch money and speech','courage and happiness','unsettled at home','speculation goes wrong','you outsmart problems','unclear partnerships','avoid shortcuts','beliefs are tested','unusual gains at work','happiness and gains','hidden expenses'],
    Ketu: ['detached from yourself','watch money and speech','courage without fuss','unsettled at home','scattered focus','problems dissolve','distance in partnerships','avoid risk','beliefs are tested','quiet progress at work','unexpected gains','good for solitude, not spending'],
  };
  const DEC = { Sun: 0, Mars: 0, Jupiter: 1, Venus: 1, Moon: 2, Saturn: 2 }; // decanate of strongest result (PD v25)

  function transits(natal, pos, av) {
    const ref = A.sign(natal.moon), h = {};
    for (const p in pos) h[p] = A.houseFrom(A.sign(pos[p]), ref);
    return Object.keys(GOOD).map(p => {
      const house = h[p], good = house in GOOD[p], v = good && GOOD[p][house];
      const blocker = v ? Object.keys(h).find(q => q !== p && q !== EXEMPT[p] && h[q] === v) : null;
      const bindu = av?.bav[p]?.[A.sign(pos[p])] ?? null;
      const active = !(p in DEC) || Math.floor((pos[p] % 30) / 10) === DEC[p];
      return { planet: p, house, good: good && !blocker, blocked: blocker || null, bindu, active, text: EFFECT[p][house - 1], source: `Phaladeepika 26, v${VERSE[p]}` };
    });
  }

  // Functional nature by lagna (BPHS 34, v19-44): [auspicious or yogakaraka, malefic]
  const NATURE = [['Jupiter Sun Mars','Saturn Mercury Venus'],['Saturn Sun','Jupiter Venus Moon'],['Venus','Mars Jupiter Sun'],['Mars Jupiter Moon','Venus Mercury'],['Mars Jupiter Sun','Mercury Venus Saturn'],['Mercury Venus','Mars Jupiter Moon'],['Saturn Mercury Moon','Jupiter Sun Mars'],['Jupiter Moon Sun','Venus Mercury Saturn'],['Mars Sun Mercury','Venus'],['Venus Mercury','Mars Jupiter Moon'],['Venus Saturn','Jupiter Moon Mars'],['Mars Moon Jupiter','Saturn Venus Sun Mercury']];
  const nature = (asc, p) => { const [g, b] = NATURE[A.sign(asc)]; return g.includes(p) ? 1 : b.includes(p) ? -1 : 0; };

  const HOUSES = ['self, body and confidence','money, family and speech','courage, skills and siblings','home, mother and peace of mind','study, creativity and children','work, health and competition','marriage and partnership','change, research and shared money','luck, teachers and dharma','career and public standing','income, friends and wishes','rest, foreign places and expenses'];
  const PERIOD = {
    Sun:'visibility, authority and self-respect', Moon:'people, feelings and home', Mars:'drive, property and competition', Mercury:'skill, trade, study and accounts',
    Jupiter:'learning, guidance, growth and savings', Venus:'relationships, comfort and art', Saturn:'discipline, duty and slow, lasting results',
    Rahu:'ambition, technology, foreign links and unusual routes', Ketu:'letting go, research and inner work',
  };
  function period(natal, ms) {
    const md = natal.dasha.find(d => d.end > ms), ad = md.subs.find(d => d.end > ms);
    const i = A.DASHA.findIndex(d => d[0] === ad.lord); let s = ad.start, pd;
    for (let j = 0; j < 9; j++) { const [lord, yrs] = A.DASHA[(i + j) % 9], e = s + (ad.end - ad.start) * yrs / 120; if (e > ms) { pd = { lord, start: s, end: e }; break; } s = e; }
    const tell = lord => {
      const house = natal.asc == null ? null : A.houseFrom(A.sign(natal.p[lord]), A.sign(natal.asc));
      const rules = natal.asc == null || !SEVEN.includes(lord) ? [] : LORD.map((l, s) => l === lord ? A.houseFrom(s, A.sign(natal.asc)) : 0).filter(Boolean).sort((a, b) => a - b);
      return { lord, theme: PERIOD[lord], house, rules, nature: natal.asc == null ? 0 : nature(natal.asc, lord) };
    };
    return { md, ad, pd, read: [tell(md.lord), tell(ad.lord), tell(pd.lord)] };
  }

  const YOGAS = ['Vishkumbha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
  const BADYOGA = [1, 6, 9, 10, 13, 17, 19, 27];
  const KARANA = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
  const GROUP = [['Swift and movable','travel, trade, learning and quick starts',[0,6,7,12,14,21,22,23]],['Fixed','anything meant to last: contracts, home, commitments',[3,11,20,25]],['Fierce','bold, hard tasks; not ceremonies',[1,9,10,19,24]],['Sharp','research, cutting out, ending things; not new starts',[5,8,17,18]],['Soft','friendship, art, love and gentle work',[4,13,16,26]],['Mixed','routine work and focused goals',[2,15]]];
  function panchang(pos, weekday) {
    const t = A.tithi(pos), y = Math.floor(A.norm(pos.Sun + pos.Moon) / (360 / 27)), k = Math.floor(t.phase / 6);
    const karana = k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni','Chatushpada','Naga'][k - 57] : KARANA[(k - 1) % 7];
    const n = A.nak(pos.Moon), g = GROUP.find(x => x[2].includes(n));
    return { tithi: t.name, tithiObj: t, yoga: YOGAS[y], yogaBad: BADYOGA.includes(y + 1), karana, bhadra: karana === 'Vishti', nakshatra: A.NAKS[n], group: g[0], suits: g[1], dayLord: A.DAYLORD[weekday] };
  }

  const clamp = x => Math.max(5, Math.min(97, Math.round(x)));
  const soft = x => clamp(50 + 47 * Math.tanh((x - 50) / 47));
  const TARA = [['Janma',-3],['Sampat',9],['Vipat',-8],['Kshema',7],['Pratyari',-7],['Sadhaka',9],['Vadha',-10],['Mitra',7],['Parama Mitra',5]];
  const AREAS = {
    Career: { houses: [10, 6], planets: ['Sun','Saturn','Mercury'], days: [0, 3, 4] },
    Money: { houses: [2, 11], planets: ['Jupiter','Mercury','Venus'], days: [3, 4, 5] },
    Love: { houses: [7, 5], planets: ['Venus','Moon','Jupiter'], days: [1, 5] },
    Health: { houses: [1, 6], planets: ['Sun','Mars','Moon'], days: [0, 2] },
  };

  // Weights are ours: the texts give direction (good or bad), not numbers.
  function day(natal, av, ms, tz) {
    const pos = A.positions(ms), tr = transits(natal, pos, av), by = Object.fromEntries(tr.map(t => [t.planet, t]));
    const wd = new Date(ms + tz * 3600000).getUTCDay(), pan = panchang(pos, wd), per = period(natal, ms), f = [];
    const add = (label, pts, source) => { if (pts) f.push({ label, pts, source }); };
    const tara = TARA[(A.nak(pos.Moon) - A.nak(natal.moon) + 27) % 9];
    add(`${tara[0]} tara from your birth star`, tara[1], 'Muhurta tradition (tara bala)');
    const m = by.Moon;
    add(`Moon in house ${m.house} from your Moon${m.blocked ? `, blocked by ${m.blocked}` : ''}: ${m.blocked ? 'mixed' : m.text}`, m.blocked ? 1 : m.good ? 10 : [4, 8, 12].includes(m.house) ? -10 : -5, 'Phaladeepika 26, v4 and v12');
    for (const [p, w] of [['Jupiter',6],['Saturn',6],['Mars',4],['Sun',4],['Mercury',2],['Venus',3],['Rahu',3]]) {
      const t = by[p]; let pts = t.blocked ? 0 : t.good ? w : -w * 0.6;
      if (t.bindu != null) pts += (t.bindu - 4) * 0.8;
      if (!t.active) pts *= 0.7;
      add(`${p} in house ${t.house}${t.blocked ? `, blocked by ${t.blocked}` : ''}: ${t.blocked ? 'neutral' : t.text}${t.bindu != null ? ` (${t.bindu} bindus)` : ''}`, Math.round(pts * 10) / 10, t.source + (t.bindu != null ? '; BPHS 66' : ''));
    }
    if (av) { const s = av.sav[A.sign(pos.Moon)]; add(`Moon crosses a sign with ${s} ashtakavarga points`, s > 30 ? 5 : s >= 28 ? 1 : s >= 25 ? -2 : -5, 'BPHS 72, v29'); }
    if (pan.yogaBad) add(`${pan.yoga} yoga`, ['Vyatipata','Vaidhriti'].includes(pan.yoga) ? -6 : -3, 'Panchang tradition');
    if (pan.tithiObj.rikta || pan.tithiObj.n === 30) add(`${pan.tithi}: better for clearing than starting`, -4, 'Panchang tradition');
    if (natal.asc != null) { const l = per.read[2]; add(`Current sub-sub-period of ${l.lord}`, l.nature * 3, 'BPHS 34 and 47'); }
    const total = 52 + f.reduce((a, x) => a + x.pts, 0);
    const ascHouse = natal.asc == null ? null : A.houseFrom(A.sign(pos.Moon), A.sign(natal.asc));
    const areas = {};
    for (const k in AREAS) {
      const a = AREAS[k]; let s = total;
      if (a.houses.includes(m.house)) s += 6;
      if (a.houses.includes(ascHouse)) s += 7;
      if (a.days.includes(wd)) s += 4;
      a.planets.forEach(p => { const t = by[p]; s += t.blocked ? 0 : t.good ? 4 : -3; });
      areas[k] = soft(s);
    }
    return { ms, score: soft(total), areas, factors: f.sort((x, y) => Math.abs(y.pts) - Math.abs(x.pts)), transits: tr, panchang: pan, period: per, pos, tara: tara[0], moonHouse: m.house, ascHouse, weekday: wd };
  }

  const LORDTIP = {
    Sun: ['Meet seniors, take the lead, get sunlight early.','ego clashes','Offer water to the rising Sun, or thank your father or a mentor.'],
    Moon: ['Care for people, home and your own mood.','deciding while emotional','Call your mother or someone who raised you. Drink enough water.'],
    Mars: ['Do the hardest task first. Exercise.','anger and rash driving','Work the body hard for 20 minutes, or help a sibling.'],
    Mercury: ['Clear email, accounts, study and paperwork.','careless messages','Write one page: what matters, what does not.'],
    Jupiter: ['Learn, teach, ask for advice, plan money.','over-promising','Read something wise, or share knowledge or food with someone.'],
    Venus: ['Give time to love, beauty and good company.','overspending on comfort','Do one kind thing for your partner or a friend.'],
    Saturn: ['Finish pending work. Keep the routine.','shortcuts and complaints','Serve someone who works hard for you, or clean one neglected corner.'],
  };
  function advice(r) {
    const best = Object.entries(r.areas).sort((a, b) => b[1] - a[1]), tip = LORDTIP[r.panchang.dayLord];
    const doing = [tip[0], `The Moon’s star is ${r.panchang.nakshatra} (${r.panchang.group.toLowerCase()}): it suits ${r.panchang.suits}.`];
    const avoid = [tip[1][0].toUpperCase() + tip[1].slice(1) + '.'];
    const up = r.factors.find(x => x.pts > 0 && / in house /.test(x.label)), down = r.factors.find(x => x.pts < 0 && / in house /.test(x.label));
    if (r.panchang.bhadra) avoid.push('New starts while Bhadra (Vishti karana) runs.');
    if (r.score < 45) avoid.push('Big launches and irreversible choices, if they can wait.');
    return { focus: best[0][0], weak: best[3][0], doing, avoid, practice: tip[2], up, down };
  }

  // Other traditions: shown beside the Vedic reading, never mixed into its score
  const ASPECT = [[0,'conjunct','fused with'],[60,'sextile','supporting'],[90,'square','pressing on'],[120,'trine','flowing with'],[180,'opposite','pulling against']];
  const STEMS = ['Jia','Yi','Bing','Ding','Wu','Ji','Geng','Xin','Ren','Gui'], BRANCH = ['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'], ELEM = ['Wood','Fire','Earth','Metal','Water'];
  const pillar = (y, m, d) => (((Date.UTC(y, m - 1, d) / 86400000 + 2440588 - 11) % 60) + 60) % 60; // 1 Jan 1944 = Jia Zi
  function others(natal, me, ms) {
    const now = A.positions(ms, false), born = A.positions(natal.ms, false), hits = [];
    for (const p of ['Sun','Mars','Mercury','Venus','Jupiter','Saturn']) for (const q of SEVEN) {
      const d = Math.abs(((now[p] - born[q] + 540) % 360) - 180);
      for (const [a, name, word] of ASPECT) { const orb = Math.abs(d - a); if (orb < 2.5) hits.push({ orb, a, text: `${p} ${name} your birth ${q}: today’s ${PERIOD[p].split(',')[0].split(' and ')[0]} is ${word} your ${PERIOD[q].split(',')[0].split(' and ')[0]}.` }); }
    }
    hits.sort((x, y) => x.orb - y.orb);
    const t = new Date(ms + me.tz * 3600000), [by, bm, bd] = me.date.split('-').map(Number);
    const Y = t.getUTCFullYear(), M = t.getUTCMonth() + 1, D = t.getUTCDate();
    let age = Y - by; if (M < bm || (M === bm && D < bd)) age--;
    const out = [{ name: 'Western transits', text: hits[0] ? hits.slice(0, 2).map(h => h.text).join(' ') : 'No close aspect to your birth chart today.' }];
    if (natal.asc != null) {
      const s = (A.sign(A.ascendant(natal.ms, me.lat, me.lon, false)) + age) % 12;
      out.push({ name: 'Hellenistic year (annual profection)', text: `At age ${age} the year belongs to house ${age % 12 + 1}: ${HOUSES[age % 12]}. Its lord is ${LORD[s]}, so themes of ${PERIOD[LORD[s]]} stand out.` });
    }
    const late = me.time && +me.time.split(':')[0] >= 23 ? 1 : 0; // the Chinese day turns at 23:00
    const b = (pillar(by, bm, bd) + late) % 60, n = pillar(Y, M, D), me5 = b % 10 >> 1, d5 = n % 10 >> 1;
    const rel = ['a day of peers: cooperate, and watch rivalry','a day of output: create, speak and share','a day of wealth: handle money and practical work','a day of pressure: respect rules and deadlines','a day of support: study, rest and accept help'][(d5 - me5 + 5) % 5];
    out.push({ name: 'Chinese BaZi day', text: `${STEMS[n % 10]} ${BRANCH[n % 12]} day. You are ${STEMS[b % 10]} ${ELEM[me5]}, so ${ELEM[d5]} makes it ${rel}.` });
    const red = x => { while (x > 9) x = String(x).split('').reduce((a, c) => a + +c, 0); return x; }, pn = red(red(bd) + red(bm) + red(Y) + red(M) + red(D));
    out.push({ name: 'Numerology', text: `Personal day ${pn}: ${['start something','cooperate and listen','express and enjoy','organise and build','change and move','care for family','reflect alone','handle money and power','finish and forgive'][pn - 1]}.` });
    return out;
  }

  const SOURCES = [
    ['Phaladeepika, ch. 26 (Mantreswara)', 'https://www.siva.sh/phaladeepika/26/1', 'Transit houses, obstruction (vedha), effects and timing. Verses 1-30 read.'],
    ['Brihat Parashara Hora Shastra', 'https://archive.org/stream/ParasharaHoraSastra/BrihatParasharaHoraSastraVedicAstrologyEbook_djvu.txt', 'Parts of ch. 6 (divisional charts), 26 (aspects), 32 (karakas), 34 (lagna rules), 36 and 75 (yogas), 47, 56 and 57 (dashas), 66 and 72 (ashtakavarga).'],
    ['Panchang elements', 'https://bhaktibharat.org/panchang/panchang-elements', 'Nakshatra natures, yogas and karanas. A modern reference page.'],
    ['Panchang guide', 'https://dekhopanchang.com/en/learn/panchang-guide', 'Cross-check for yoga, karana and Bhadra. A modern reference page.'],
    ['NASA JPL Horizons', 'https://ssd.jpl.nasa.gov/horizons/', 'Reference used to test planet positions.'],
    ['Does monitoring goal progress promote goal attainment? (Harkin et al., 2016)', 'https://eprints.whiterose.ac.uk/id/eprint/87431/1/bul%20harkin%20raw%20final.pdf', 'Why the journal exists: tracking progress helps people reach goals.'],
    ['Traditional profections', 'https://kerykeion.net/content/learn-astrology/traditional-profection-lord', 'Hellenistic year lord. A modern summary.'],
  ];
  return { ashtakavarga, transits, period, panchang, day, advice, others, nature, HOUSES, PERIOD, SOURCES, SEVEN, LORD, pillar };
})();
if (typeof module !== 'undefined') module.exports = Guide;
