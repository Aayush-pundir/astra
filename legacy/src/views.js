// Year, chart, goals, journal and form screens

function curve() {
  const W = 1000, H = 220;
  const smooth = year.map((_, i) => { const s = year.slice(Math.max(0, i - 13), i + 14); return s.reduce((a, r) => a + r.score, 0) / s.length; });
  const lo = Math.min(...smooth) - 4, hi = Math.max(...smooth) + 4;
  const pts = smooth.map((v, i) => `${(i / (year.length - 1) * W).toFixed(1)},${(H - 24 - (v - lo) / (hi - lo) * (H - 40)).toFixed(1)}`).join(' ');
  const labels = MONTHS.map((m, i) => `<text x="${i * W / 12 + 6}" y="${H - 4}" fill="var(--dim)" font-size="13">${m.slice(0, 3)}</text>`).join('');
  return `<div class="scroll"><svg viewBox="0 0 ${W} ${H}" style="min-width:600px" role="img" aria-label="Energy curve for 2027"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0cf7a" stop-opacity=".35"/><stop offset="1" stop-color="#f0cf7a" stop-opacity="0"/></linearGradient></defs><polygon points="0,${H - 20} ${pts} ${W},${H - 20}" fill="url(#g)"/><polyline points="${pts}" fill="none" stroke="#f0cf7a" stroke-width="2.5"/>${labels}</svg></div>`;
}

function movements() {
  const out = [], names = ['Sun','Mars','Mercury','Jupiter','Venus','Saturn','Rahu'];
  let prevSign = null, prevR = null;
  for (let t = Date.UTC(2026, 11, 31, 6); t < Date.UTC(2028, 0, 1); t += 86400000) {
    const p = A.positions(t), signs = {}, retro = {};
    names.forEach(n => { signs[n] = A.sign(p[n]); if (['Mars','Mercury','Jupiter','Venus','Saturn'].includes(n)) retro[n] = A.retrograde(t, n); });
    if (prevSign) names.forEach(n => {
      if (n !== 'Sun' && signs[n] !== prevSign[n]) out.push([t, `${n} enters ${A.SIGNS[signs[n]]}`]);
      if (n in retro && retro[n] !== prevR[n]) out.push([t, `${n} turns ${retro[n] ? 'retrograde' : 'direct'}`]);
    });
    prevSign = signs; prevR = retro;
  }
  return out;
}

function yearView() {
  const avg = m => { const s = year.filter(r => +r.iso.slice(5, 7) === m + 1); return Math.round(s.reduce((a, r) => a + r.score, 0) / s.length); };
  const ranked = MONTHS.map((n, i) => [n, avg(i)]).sort((a, b) => b[1] - a[1]);
  const sel = year.find(r => r.iso === selected) || year.reduce((a, b) => b.score > a.score ? b : a);
  selected = sel.iso;
  const months = MONTHS.map((n, i) => {
    const days = year.filter(r => +r.iso.slice(5, 7) === i + 1), pad = (new Date(days[0].t).getUTCDay() + 6) % 7;
    return `<div><div class="row between"><b>${n}</b><span class="small">${avg(i)}</span></div><div class="cal">${'<span></span>'.repeat(pad)}${days.map(r => `<button data-day="${r.iso}" class="${r.iso === selected ? 'sel' : ''}" style="background:${colour(r.score)};color:${r.score >= 62 ? '#1c1233' : '#fff'}" aria-label="${nice(r.t)}, score ${r.score}">${+r.iso.slice(8)}</button>`).join('')}</div></div>`;
  }).join('');
  return `<h1>Your 2027</h1><p class="sub">Strongest months: ${ranked.slice(0, 3).map(x => x[0]).join(', ')}. Go gently in ${ranked.slice(-2).map(x => x[0]).join(' and ')}.</p>
  <div class="grid">
    <section class="card wide"><h2>Energy curve</h2>${curve()}</section>
    <section class="card"><h2>${nice(sel.t, { weekday:'long', day:'numeric', month:'long' })}</h2><div class="big">${sel.score}</div><p>${verdict(sel.score)}</p><p class="small" style="margin:8px 0 12px">${sel.panchang.tithi} · Moon in ${A.SIGNS[A.sign(sel.pos.Moon)]} · ${sel.tara} tara</p>${bars(sel.areas)}<button data-open="${sel.iso}">Open this day’s guide</button></section>
    <section class="card span2"><h2>Planet movements</h2><div style="max-height:330px;overflow:auto">${movements().map(([t, s]) => `<div class="li"><span>${s}</span><span class="small">${nice(t)}</span></div>`).join('')}</div></section>
    <section class="card wide"><h2>Every day, scored</h2><p class="small" style="margin-bottom:12px">Gold is best, violet is good, dark is steady, plum is slow. Tap a date, then open its full guide.</p><div class="months">${months}</div></section>
  </div>`;
}

function chartView() {
  const p = natal.p, asc = natal.asc, base = A.sign(asc ?? natal.moon);
  const spots = [[200,95],[100,45],[45,100],[95,200],[45,300],[100,355],[200,305],[300,355],[355,300],[305,200],[355,100],[300,45]];
  const short = { Sun:'Su', Moon:'Mo', Mars:'Ma', Mercury:'Me', Jupiter:'Ju', Venus:'Ve', Saturn:'Sa', Rahu:'Ra', Ketu:'Ke' };
  const cells = spots.map(([x, y], i) => {
    const s = (base + i) % 12, here = Object.keys(p).filter(k => A.sign(p[k]) === s).map(k => short[k]);
    const lines = []; for (let j = 0; j < here.length; j += 3) lines.push(here.slice(j, j + 3).join(' '));
    return `<text x="${x}" y="${y - 12}" text-anchor="middle" fill="var(--dim)" font-size="11">${s + 1}</text>` + lines.map((l, j) => `<text x="${x}" y="${y + 6 + j * 16}" text-anchor="middle" fill="var(--gold)" font-size="14">${l}</text>`).join('');
  }).join('');
  const now = Date.now(), md = natal.dasha.find(d => d.end > now), ad = md?.subs.find(d => d.end > now);
  const per = G.period(natal, now), ord = n => n + (['st','nd','rd'][n - 1] || 'th');
  const story = per.read.map((x, i) => `<div class="li"><span><b>${x.lord}</b> <span class="tag">${['main period','sub-period','right now'][i]}</span><br><span class="small">${x.theme}${x.house ? `. Sits in your ${ord(x.house)} house (${G.HOUSES[x.house - 1]})${x.rules.length ? ` and rules ${x.rules.map(ord).join(' and ')}` : ''}. ${x.nature > 0 ? 'Helpful' : x.nature < 0 ? 'Demanding' : 'Neutral'} for your lagna` : ''}.</span></span></div>`).join('');
  const strength = av ? A.SIGNS.map((s, i) => [A.houseFrom(i, A.sign(asc)), s, av.sav[i]]).sort((a, b) => a[0] - b[0]).map(([n, s, x]) => `<div class="row between small"><span>${n}. ${G.HOUSES[n - 1]}</span><span>${x}</span></div><div class="bar" style="margin-bottom:7px"><i style="width:${x / 42 * 100}%;background:${x > 30 ? 'var(--gold)' : x >= 25 ? '#9a7fd6' : 'var(--bad)'}"></i></div>`).join('') : '';
  const rows = Object.entries(p).map(([k, v]) => `<tr><td>${k}${['Rahu','Ketu','Sun','Moon'].includes(k) ? '' : A.retrograde(natal.ms, k) ? ' (R)' : ''}</td><td>${A.SIGNS[A.sign(v)]}</td><td>${Math.floor(v % 30)}°${String(Math.floor(v % 1 * 60)).padStart(2, '0')}′</td><td>${A.NAKS[A.nak(v)]} ${A.pada(v)}</td></tr>`).join('');
  const fmt = t => nice(t, { month:'short', year:'numeric' });
  return `<h1>Your birth chart</h1><p class="sub">${asc === null ? 'Birth time unknown, so this is a Moon chart and the Moon may be a few degrees off.' : `Lagna ${A.SIGNS[A.sign(asc)]} (${A.HINDI[A.sign(asc)]}) · `} Rashi ${A.SIGNS[A.sign(natal.moon)]} · Nakshatra ${A.NAKS[A.nak(natal.moon)]}</p>
  <div class="grid">
    <section class="card"><h2>${asc === null ? 'Chandra kundli' : 'Lagna kundli'}</h2><svg viewBox="0 0 400 400" style="max-width:420px;margin:auto" role="img" aria-label="North Indian style chart"><g fill="none" stroke="var(--line)" stroke-width="1.5"><rect x="2" y="2" width="396" height="396"/><path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z"/></g>${cells}</svg><p class="small">Numbers are signs (1 = Aries). The top diamond is the first house.</p></section>
    <section class="card scroll"><h2>Planets (sidereal, Lahiri)</h2><table><tr><th>Graha</th><th>Sign</th><th>Degree</th><th>Nakshatra, pada</th></tr>${rows}</table></section>
    <section class="card"><h2>The chapter you are in</h2>${story}<p class="small" style="margin-top:8px">BPHS ch. 34 and 47.</p></section>
    ${av ? `<section class="card span2"><h2>Strength of your life areas</h2>${strength}<p class="small">Ashtakavarga points. Above 30 is strong (BPHS ch. 72), the average is 28.</p></section>` : ''}
    <section class="card"><h2>Vimshottari dasha</h2>${md ? `<p>Now: <b style="color:var(--gold)">${md.lord} – ${ad.lord}</b></p><p class="small">This sub-period runs until ${fmt(ad.end)}.</p>` : ''}${natal.dasha.filter(d => d.end > natal.ms).map(d => `<div class="li"><span>${d === md ? '▸ ' : ''}${d.lord}</span><span class="small">${fmt(Math.max(d.start, natal.ms))} – ${fmt(d.end)}</span></div>`).join('')}</section>
  </div>`;
}

function bestDates(area) {
  const from = todayIso(), picked = [];
  year.filter(r => r.iso >= from).sort((a, b) => b.areas[area] - a.areas[area] || b.score - a.score || a.t - b.t)
    .some(r => { if (picked.every(x => Math.abs(x.t - r.t) > 20 * 86400000)) picked.push(r); return picked.length === 5; });
  return picked.sort((a, b) => a.t - b.t);
}

function goalsView() {
  return `<h1>Your 2027 vision board</h1><p class="sub">Add what you want. Each goal gets its five best dates.</p>
  <div class="grid">
    <form class="card wide row" id="goalForm"><input id="goalText" required maxlength="80" placeholder="e.g. Launch my own practice" aria-label="Goal" style="flex:1 1 240px;width:auto"><select id="goalArea" aria-label="Area" style="width:auto">${Object.keys(COL).map(k => `<option>${k}</option>`).join('')}</select><button class="primary">Add goal</button></form>
    ${live().map(g => `<section class="card" style="border-top:3px solid ${COL[g.area]}"><div class="row between"><h2 style="${g.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(g.text)}</h2><span class="tag">${g.area}</span></div>
      ${bestDates(g.area).map(r => `<div class="li"><span>${nice(r.t, { weekday:'short', day:'numeric', month:'short' })}</span><span style="color:${COL[g.area]}">${r.areas[g.area]}</span></div>`).join('')}
      <div class="row" style="margin-top:12px"><button data-done="${g.id}">${g.done ? 'Reopen' : 'Mark done'}</button><button data-del="${g.id}">Remove</button></div></section>`).join('') || '<p class="sub">No goals yet.</p>'}
  </div>`;
}


function formView() {
  const me = S.me || {};
  const city = me.city ?? 'New Delhi';
  return `<form class="card form" id="birth"><h1 style="margin-top:0">Plan 2027 by your stars</h1><p class="sub" style="margin-bottom:18px">Your details are private to you. In the claude.ai app they sync between your devices.</p>
    <div class="f"><label for="name">Name</label><input id="name" required maxlength="30" value="${esc(me.name || '')}"></div>
    <div class="f"><label for="date">Date of birth</label><input id="date" type="date" required min="1900-01-01" max="2026-12-31" value="${me.date || ''}"></div>
    <div class="f"><label for="time">Time of birth (leave empty if unsure)</label><input id="time" type="time" value="${me.time || ''}"></div>
    <div class="f"><label for="city">Birth city</label><select id="city">${CITIES.map(c => `<option ${c[0] === city ? 'selected' : ''}>${c[0]}</option>`).join('')}<option value="other" ${city === 'other' ? 'selected' : ''}>Somewhere else</option></select></div>
    <div class="row f" id="custom" ${city === 'other' ? '' : 'hidden'}><div style="flex:1"><label for="lat">Latitude (north +)</label><input id="lat" type="number" step="0.01" min="-66" max="66" value="${me.lat ?? ''}"></div><div style="flex:1"><label for="lon">Longitude (east +)</label><input id="lon" type="number" step="0.01" min="-180" max="180" value="${me.lon ?? ''}"></div><div style="flex:1"><label for="tz">Hours from UTC</label><input id="tz" type="number" step="0.25" min="-12" max="14" value="${me.tz ?? 5.5}"></div></div>
    <button class="primary" style="width:100%;padding:11px">Read my chart</button><div id="install" hidden style="margin-top:12px"><button type="button" data-install style="width:100%">Install as a desktop app</button></div></form>`;
}
