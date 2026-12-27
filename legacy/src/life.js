// Life tracking. Your own records are the truth about habits: nothing here is derived from the chart.
const MEALS = ['Home-cooked','Fruit or salad','Protein','Outside food','Fried or packaged','Sweet','Tea or coffee','Alcohol'];
const SCALES = [['mood','Mood',['😞','😕','😐','🙂','😄']],['energy','Energy',['1','2','3','4','5']],['stress','Stress',['1','2','3','4','5']],['focus','Focus',['1','2','3','4','5']]];
const lifeIso = () => { const t = todayIso(); return guideDate && guideDate < t ? guideDate : t; };
const lastDays = n => Array.from({ length: n }, (_, i) => shift(todayIso(), i - n + 1));
const vals = (k, n) => lastDays(n).map(d => S.days[d]?.[k]).filter(v => v != null && !(k === 'water' && !v));
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

function correlate(rows) {
  const n = rows.length, mx = mean(rows.map(r => r[0])), my = mean(rows.map(r => r[1]));
  const c = rows.reduce((a, r) => a + (r[0] - mx) * (r[1] - my), 0), den = Math.sqrt(rows.reduce((a, r) => a + (r[0] - mx) ** 2, 0) * rows.reduce((a, r) => a + (r[1] - my) ** 2, 0));
  return { n, k: den ? c / den : 0 };
}
function lifeTips() {
  const out = [], sleep = vals('sleep', 7), water = vals('water', 7), ex = lastDays(7).reduce((a, d) => a + (S.days[d]?.exercise || 0), 0), stress = vals('stress', 5);
  if (sleep.length >= 3 && mean(sleep) < 7) out.push(`You averaged ${mean(sleep).toFixed(1)} hours of sleep. Adults generally need 7 or more, so move bedtime 30 minutes earlier tonight.`);
  if (water.length >= 3 && mean(water) < 6) out.push(`You averaged ${mean(water).toFixed(1)} glasses of water. Keep a bottle in sight and drink one glass with each meal.`);
  if (vals('exercise', 7).length >= 3 && ex < 150) out.push(`${ex} active minutes in the last 7 days. The usual target is 150, so a 20 minute walk today helps.`);
  if (stress.length >= 3 && mean(stress) >= 4) out.push('Stress has been high for days. Drop one thing from today, and talk to someone you trust. If it does not ease, see a doctor or counsellor.');
  const junk = lastDays(7).filter(d => S.days[d]?.food?.some(f => /Fried|Sweet/.test(f))).length;
  if (junk >= 4) out.push(`Fried food or sweets on ${junk} of the last 7 days. Swap one of them for fruit today.`);
  return out;
}
function lifeLinks() {
  const out = [];
  for (const [a, b, label] of [['sleep','energy','Sleep and energy'],['sleep','mood','Sleep and mood'],['exercise','mood','Exercise and mood'],['water','energy','Water and energy'],['stress','focus','Stress and focus']]) {
    const rows = Object.values(S.days).filter(d => d[a] != null && d[b] != null && !(a === 'water' && !d.water)).map(d => [d[a], d[b]]);
    if (rows.length >= 14) { const { n, k } = correlate(rows); out.push([label, k, n, Math.abs(k) >= 2 / Math.sqrt(n)]); }
  }
  return out;
}
function spark(k, max, color) {
  return `<div style="display:flex;gap:3px;align-items:flex-end;height:54px" role="img" aria-label="${k}, last 14 days">${lastDays(14).map(d => { const v = S.days[d]?.[k]; return `<i title="${nice(Date.parse(d))}: ${v ?? 'not logged'}" style="flex:1;border-radius:4px 4px 0 0;height:${v ? Math.max(6, Math.min(100, v / max * 100)) : 3}%;background:${v ? color : 'rgba(255,255,255,.12)'}"></i>`; }).join('')}</div>`;
}
function journalView() {
  const iso = lifeIso(), t = todayIso(), d = S.days[iso] || { water: 0, habits: [] }, links = lifeLinks(), tips = lifeTips();
  const pick = (k, faces) => `<div class="row rate">${faces.map((e, i) => `<button data-set="${k}" data-val="${i + 1}" class="${d[k] === i + 1 ? 'on' : ''}" aria-label="${k} ${i + 1} of 5">${e}</button>`).join('')}</div>`;
  const past = Object.keys(S.days).filter(k => S.days[k].note || S.days[k].decision).sort().reverse().slice(0, 30);
  return `<div class="row between"><div><h1>Your life, day by day</h1><p class="sub">${nice(Date.parse(iso), { weekday:'long', day:'numeric', month:'long' })}</p></div><div class="row"><button data-go="${shift(iso, -1)}" aria-label="Previous day">‹</button><button data-go="${t}" class="${iso === t ? 'on' : ''}">Today</button>${iso < t ? `<button data-go="${shift(iso, 1)}" aria-label="Next day">›</button>` : ''}</div></div>
  <div class="grid">
    <section class="card"><h2>Water</h2><div class="big">${d.water || 0}<span class="small"> / 8 glasses</span></div><div class="bar"><i style="width:${Math.min(100, (d.water || 0) / 8 * 100)}%;background:var(--sky)"></i></div><div class="row"><button class="primary" data-water="1">+ glass</button><button data-water="-1">Undo</button></div></section>
    <section class="card"><h2>Food</h2><div class="row">${MEALS.map(m => `<button data-food="${m}" class="${d.food?.includes(m) ? 'on' : ''}" aria-pressed="${!!d.food?.includes(m)}">${m}</button>`).join('')}</div><input id="meals" data-field="meals" maxlength="300" placeholder="What did you eat?" aria-label="Meals" value="${esc(d.meals || '')}" style="margin-top:12px"></section>
    <section class="card"><h2>Sleep and movement</h2><label for="sleep">Hours slept last night: <b id="sleepOut">${d.sleep ?? 'not logged'}</b></label><input type="range" id="sleep" data-num="sleep" min="0" max="12" step="0.5" value="${d.sleep ?? 7}"><label for="exercise" style="margin-top:14px">Active minutes: <b id="exerciseOut">${d.exercise ?? 'not logged'}</b></label><input type="range" id="exercise" data-num="exercise" min="0" max="180" step="5" value="${d.exercise ?? 0}"></section>
    <section class="card"><h2>How you feel</h2>${SCALES.map(([k, n, f]) => `<div class="small" style="margin:8px 0 4px">${n}${k === 'mood' ? '' : ' (5 is most)'}</div>${pick(k, f)}`).join('')}</section>
    <section class="card"><h2>Habits</h2>${S.habits.map((h, i) => `<label class="li" style="font-size:14px;color:var(--ink)"><span>${esc(h)}</span><input type="checkbox" data-habit="${i}" style="width:20px" ${d.habits?.includes(h) ? 'checked' : ''}></label>`).join('')}<form id="habitForm" class="row" style="margin-top:10px"><input id="habitText" required maxlength="40" placeholder="New habit" aria-label="New habit" style="flex:1;width:auto"><button>Add</button></form></section>
    <section class="card"><h2>Notes and decisions</h2><label for="noteJ">What happened</label><textarea id="noteJ" data-field="note" rows="2" maxlength="600">${esc(d.note || '')}</textarea><label for="decision" style="margin-top:10px">A decision I made, and why</label><textarea id="decision" data-field="decision" rows="2" maxlength="600">${esc(d.decision || '')}</textarea></section>
    <section class="card wide"><h2>What your records suggest</h2>${tips.length ? `<ul>${tips.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="sub">Log three or more days and practical suggestions appear here. They come from your records, never from the planets.</p>'}</section>
    <section class="card wide"><h2>Last 14 days</h2><div class="grid" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[['water','Water',8,'var(--sky)'],['sleep','Sleep',9,'#9a7fd6'],['exercise','Active minutes',60,'var(--mint)'],['mood','Mood',5,'var(--gold)'],['energy','Energy',5,'var(--rose)'],['stress','Stress',5,'var(--bad)']].map(([k, n, m, c]) => `<div>${spark(k, m, c)}<div class="row between small"><span>${n}</span><span>${mean(vals(k, 14))?.toFixed(1) ?? '–'}</span></div></div>`).join('')}</div></section>
    <section class="card"><h2>What moves you</h2>${links.length ? links.map(([l, k, n, real]) => `<div class="li"><span>${l}<br><span class="small">${real ? (k > 0 ? 'They rise together' : 'One rises as the other falls') : 'No clear link yet'}, ${n} days</span></span><span>${k.toFixed(2)}</span></div>`).join('') : '<p class="sub">After 14 logged days, this shows which habits go with your better days.</p>'}</section>
    <section class="card"><h2>Does the astrology fit you?</h2>${proof()}</section>
    <section class="card"><h2>Your data</h2><p class="small">Private to you. Copy everything as text, or delete it for good.</p><div class="row" style="margin-top:10px"><button data-copy>Copy my data</button><button data-wipe style="border-color:var(--bad)">Delete everything</button></div></section>
    ${past.length ? `<section class="card wide"><h2>Looking back</h2>${past.map(k => `<div class="li"><span><b>${nice(Date.parse(k), { day:'numeric', month:'short', year:'numeric' })}</b><br>${esc(S.days[k].note || '')}${S.days[k].decision ? `<br><span class="small">Decided: ${esc(S.days[k].decision)}</span>` : ''}</span></div>`).join('')}</section>` : ''}
  </div>`;
}

// ---------- live kundli and systems screens ----------
function diamond(firstSign, layers, label) {
  const spots = [[200,95],[100,45],[45,100],[95,200],[45,300],[100,355],[200,305],[300,355],[355,300],[305,200],[355,100],[300,45]];
  const short = { Sun:'Su', Moon:'Mo', Mars:'Ma', Mercury:'Me', Jupiter:'Ju', Venus:'Ve', Saturn:'Sa', Rahu:'Ra', Ketu:'Ke' };
  const cells = spots.map(([x, y], i) => {
    const s = (firstSign + i) % 12; let row = 0;
    return `<text x="${x}" y="${y - 24}" text-anchor="middle" fill="var(--dim)" font-size="11">${s + 1}</text>` + layers.map(([at, color]) => { const n = Object.keys(at).filter(k => at[k] === s).map(k => short[k]), o = []; for (let j = 0; j < n.length; j += 3) o.push(`<text x="${x}" y="${y - 8 + 15 * row++}" text-anchor="middle" fill="${color}" font-size="13">${n.slice(j, j + 3).join(' ')}</text>`); return o.join(''); }).join('');
  }).join('');
  return `<svg viewBox="0 0 400 400" style="max-width:460px;margin:auto" role="img" aria-label="${label}"><g fill="none" stroke="rgba(190,170,255,.35)" stroke-width="1.5"><rect x="2" y="2" width="396" height="396"/><path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z"/></g>${cells}</svg>`;
}
const signsOf = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, A.sign(v)]));
let openPlanets = new Set(), vargaN = 9;
function liveView() {
  const now = Date.now(), rows = Live.read(natal, av, now), first = A.sign(natal.asc ?? natal.moon);
  return `<h1>Your kundli, live</h1><p class="sub">${nice(now + S.me.tz * 3600000, { day:'numeric', month:'long', year:'numeric' })}, ${clock(now)}. Refreshes every minute.</p>
  <div class="grid"><section class="card"><div class="row between small" style="margin-bottom:10px"><span style="color:var(--gold)">● Birth planets</span><span style="color:var(--sky)">● Planets now</span></div>${diamond(first, [[signsOf(natal.p), 'var(--gold)'], [Object.fromEntries(rows.map(r => [r.planet, A.sign(r.lon)])), 'var(--sky)']], 'Birth chart with current planets')}<p class="small" style="margin-top:8px">The top diamond is your ${natal.asc == null ? 'Moon sign, because your birth time is not set' : 'lagna, house 1'}. Houses run anticlockwise.</p></section>
  <section class="card span2"><h2>What each planet is doing</h2>${rows.map(r => {
    const t = r.transit, mood = t.blocked ? ['Neutral', 'var(--dim)'] : t.good ? ['Supportive', 'var(--mint)'] : ['Testing', 'var(--bad)'];
    return `<details data-planet="${r.planet}" ${openPlanets.has(r.planet) ? 'open' : ''}><summary class="li" style="color:var(--ink)"><span><b>${r.planet}</b> <span class="small">${r.sign} ${r.deg}, house ${r.house}${r.retro && !/Rahu|Ketu/.test(r.planet) ? ', retrograde' : ''}${r.role ? ' · ' + r.role : ''}</span></span><span style="color:${mood[1]}">${mood[0]}</span></summary>
      <div style="padding:10px 0 14px"><p><b>Why:</b> ${r.why}</p><p style="margin-top:8px"><b>Effect:</b> house ${t.house} from your Moon. ${t.blocked ? `Normally good, but ${t.blocked} stands in its obstruction point, which cancels it.` : t.text[0].toUpperCase() + t.text.slice(1) + '.'}${t.bindu != null ? ` It has ${t.bindu} of 8 bindus here, ${t.bindu >= 5 ? 'which strengthens it' : t.bindu <= 3 ? 'which weakens it' : 'which is average'}.` : ''}</p>
      ${r.touches.length ? `<p style="margin-top:8px"><b>Touching your chart:</b> ${r.touches.map(x => x.how).join('; ')}.</p>` : ''}<p class="small" style="margin-top:8px">${r.nak} pada ${r.pada} · moving ${Math.abs(r.speed).toFixed(2)}° a day${r.looks.length ? ` · looks at house ${r.looks.join(', ')}` : ''}${natal.asc == null ? '' : ` · ${r.nature > 0 ? 'a helper' : r.nature < 0 ? 'demanding' : 'neutral'} for your lagna`}<br>${t.source}; aspects BPHS 26; lagna rules BPHS 34</p></div></details>`; }).join('')}</section></div>`;
}
function systemsView() {
  const p = natal.p, asc = natal.asc, V = Live.VARGA, y = Live.yogas(natal);
  const at = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Live.varga(vargaN, v)]));
  return `<h1>Every system, kept separate</h1><p class="sub">They have different rules and can disagree. None of these change your daily score.</p>
  <div class="grid"><section class="card"><h2>D${vargaN}: ${V[vargaN][0]}</h2><select id="vargaPick" aria-label="Divisional chart" style="margin-bottom:12px">${Object.keys(V).map(n => `<option value="${n}" ${+n === vargaN ? 'selected' : ''}>D${n} · ${V[n][0]}</option>`).join('')}</select>${diamond(asc == null ? at.Moon : Live.varga(vargaN, asc), [[at, 'var(--gold)']], `D${vargaN} chart`)}<p class="small" style="margin-top:8px">BPHS ch. 6. ${vargaN > 12 ? 'Fine divisions shift with a few minutes of birth time, so read this one lightly.' : ''}</p></section>
  <section class="card"><h2>Yogas in your chart</h2>${y.length ? y.map(([n, d, s]) => `<div class="li"><span><b style="color:var(--gold)">${n}</b><br>${d}<br><span class="small">${s}</span></span></div>`).join('') : '<p class="sub">None of the few yogas checked here are present.</p>'}</section>
  <section class="card"><h2>Jaimini: your seven karakas</h2>${Live.karakas(p).map(([n, k, d]) => `<div class="li"><span><b>${n}</b><br><span class="small">${d}</span></span><span class="small">${k}</span></div>`).join('')}<p class="small" style="margin-top:8px">BPHS ch. 32, seven-planet version. Some teachers use eight.</p></section>
  <section class="card scroll"><h2>KP: star and sub lords</h2><table><tr><th>Point</th><th>Sign</th><th>Star</th><th>Sub</th></tr>${[...(asc == null ? [] : [['Lagna', asc]]), ...Object.entries(p)].map(([k, v]) => `<tr><td>${k}</td>${Live.kp(v).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table><p class="small" style="margin-top:8px">In KP the sub lord decides. House cusps are not included.</p></section>
  <section class="card span2"><h2>Today in other traditions</h2>${G.others(natal, S.me, noon(todayIso())).map(o => `<div class="li"><span><b>${o.name}</b><br><span class="small">${o.text}</span></span></div>`).join('')}</section></div>`;
}
