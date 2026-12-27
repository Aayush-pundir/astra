// 3D sky: you at the centre, the nine grahas on their sidereal longitudes, the zodiac around them.
const Sky = (() => {
  const A = Astro, URL3 = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
  const LOOK = { Moon:[3.2,.34,'#e8e4f5','#a9a3c4'], Mercury:[4.3,.27,'#a8c7a0','#5d7d62'], Venus:[5.4,.37,'#ffe3c2','#d69a78'], Sun:[6.6,.78,'#ffe08a','#ff9a3c'], Mars:[7.8,.33,'#e0694a','#7d2c20'], Jupiter:[9,.66,'#e6c79a','#a06a45'], Saturn:[10.2,.54,'#d9c38a','#8d7747'], Rahu:[11.2,.32,'#4b4a78','#15142b'], Ketu:[11.2,.32,'#8b5a4a','#2b1512'] };
  const ORDER = Object.keys(LOOK), at = (lon, r) => [r * Math.cos(lon * Math.PI / 180), 0, -r * Math.sin(lon * Math.PI / 180)];
  let T, renderer, scene, camera, host, balls = {}, labels = {}, birth, picked, onPick = () => {}, theta = -1.2, phi = .95, dist = 31, target = {}, shown = {}, ring, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function surface(a, b, name) {
    return canvas(256, 128, (x, w, h) => {
      x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b;
      const bands = ['Jupiter', 'Saturn', 'Venus'].includes(name);
      for (let i = 0; i < (bands ? 13 : 110); i++) {
        x.globalAlpha = .12 + Math.random() * .3;
        if (bands) x.fillRect(0, Math.random() * h, w, 2 + Math.random() * 9);
        else { x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 9, 0, 7); x.fill(); }
      }
    });
  }
  function text(s, color, size) {
    const map = canvas(256, 64, (x, w, h) => { x.font = '600 34px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, w / 2, h / 2); });
    const m = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false })); m.scale.set(size * 4, size, 1); return m;
  }
  function glow(color, size) {
    const map = canvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const m = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.scale.set(size, size, 1); return m;
  }
  function circle(r, color, opacity) {
    const p = []; for (let i = 0; i <= 128; i++) p.push(new T.Vector3(...at(i * 360 / 128, r)));
    return new T.Line(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color, transparent: true, opacity }));
  }

  async function start(el) {
    host = el; T = await import(URL3);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.prepend(renderer.domElement);
    renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', '3D sky with the nine grahas. Drag to turn, pinch or scroll to zoom, tap a planet to read it.');
    scene = new T.Scene(); camera = new T.PerspectiveCamera(45, 1, .1, 400);
    scene.add(new T.AmbientLight('#a99ce0', 1.1));
    const pts = []; for (let i = 0; i < 1800; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 90); pts.push(v.x, v.y, v.z); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff', size: .32, transparent: true, opacity: .8 })));
    const earth = new T.Mesh(new T.SphereGeometry(.6, 32, 24), new T.MeshStandardMaterial({ map: surface('#2f6fb0', '#4e9a63', 'Earth'), roughness: .8 }));
    const you = text('You', '#cfe6ff', .75); you.position.y = 1.1; scene.add(earth, you, glow('rgba(90,150,230,.5)', 3)); scene.userData.earth = earth;
    ring = new T.Group(); scene.add(ring);
    for (let i = 0; i < 12; i++) {
      const seg = new T.Mesh(new T.RingGeometry(12.2, 14.2, 24, 1, i * Math.PI / 6 + .012, Math.PI / 6 - .024), new T.MeshBasicMaterial({ color: ['#c8603f','#5f8a4e','#c9a94a','#4a78b5'][i % 4], transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }));
      seg.rotation.x = -Math.PI / 2; ring.add(seg);
      const t = text(A.SIGNS[i], '#e9dcff', .95); t.position.set(...at(i * 30 + 15, 13.2)); t.position.y = .45; ring.add(t);
    }
    for (const n of ORDER) {
      const [r, size, a, b] = LOOK[n], node = /Rahu|Ketu/.test(n);
      scene.add(circle(r, '#8f7bd0', .22));
      const g = new T.Group(), mat = n === 'Sun' ? new T.MeshBasicMaterial({ map: surface(a, b, n) }) : new T.MeshStandardMaterial({ map: surface(a, b, n), roughness: .75, emissive: b, emissiveIntensity: node ? .5 : .15 });
      const ball = new T.Mesh(new T.SphereGeometry(size, 40, 28), mat); ball.userData.name = n; g.add(ball);
      if (n === 'Sun') g.add(glow('rgba(255,190,90,.95)', 5), new T.PointLight('#ffe2b0', 160, 0, 1.6));
      if (n === 'Moon') g.add(glow('rgba(220,215,255,.5)', 1.8));
      if (n === 'Saturn') { const s = new T.Mesh(new T.RingGeometry(.75, 1.2, 64), new T.MeshBasicMaterial({ color: '#d9c38a', transparent: true, opacity: .6, side: T.DoubleSide })); s.rotation.x = 1.25; g.add(s); }
      if (node) { const s = new T.Mesh(new T.TorusGeometry(.52, .035, 8, 40), new T.MeshBasicMaterial({ color: n === 'Rahu' ? '#8d86ff' : '#ff9a75' })); s.rotation.x = 1.1; g.add(s); }
      const l = text(n, '#ffffff', .72); l.position.y = size + .55; g.add(l); labels[n] = l;
      scene.add(g); balls[n] = g;
    }
    birth = new T.Group(); scene.add(birth);
    controls(renderer.domElement);
    new ResizeObserver(size).observe(host); size(); kick();
    // a throttled page may get no animation frames, which would leave the sky blank, so draw directly when they stop
    setInterval(() => { if (!document.hidden && performance.now() - lastT > 900) { cancelAnimationFrame(raf); frame(performance.now()); } }, 500);
    if (Object.keys(target).length) shown = { ...target };
    return true;
  }
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function controls(c) {
    const ps = new Map(); let moved = 0, pinch = 0;
    const clampD = d => Math.max(9, Math.min(48, d));
    c.addEventListener('pointerdown', e => { ps.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); if (ps.size === 1) moved = 0; pinch = 0; });
    c.addEventListener('pointermove', e => {
      const p = ps.get(e.pointerId); if (!p) return;
      if (ps.size === 1) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); theta -= dx * .006; phi = Math.max(.08, Math.min(1.5, phi - dy * .005)); }
      ps.set(e.pointerId, [e.clientX, e.clientY]);
      if (ps.size === 2) { const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = clampD(dist * pinch / d); pinch = d; moved = 99; }
    });
    const up = e => { if (ps.has(e.pointerId) && e.type === 'pointerup' && moved < 8) pick(e); ps.delete(e.pointerId); pinch = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { if (!host.classList.contains('full')) return; e.preventDefault(); dist = clampD(dist * (1 + e.deltaY * .001)); }, { passive: false });
  }
  function pick(e) {
    // nearest planet on screen within a thumb's width
    const r = renderer.domElement.getBoundingClientRect(); let best = null, bd = 34;
    for (const n of ORDER) { const v = balls[n].position.clone().project(camera), d = Math.hypot((v.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - v.y) / 2 * r.height - (e.clientY - r.top)); if (d < bd) { bd = d; best = n; } }
    select(best); onPick(best);
  }
  function select(n) { picked = n; }
  let lastT = 0;
  let raf = 0;
  function kick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (document.hidden || !host.clientHeight) return;
    const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    if (!still) theta += dt * .018;
    for (const n of ORDER) if (target[n] != null) {
      shown[n] ??= target[n]; const d = ((target[n] - shown[n] + 540) % 360) - 180; shown[n] = A.norm(shown[n] + d * (still ? 1 : Math.min(1, dt * 5)));
      const g = balls[n]; g.position.set(...at(shown[n], LOOK[n][0])); if (!still) g.children[0].rotation.y += dt * .3;
      const k = n === picked ? 1.55 : 1; g.scale.lerp(new T.Vector3(k, k, k), .15);
    }
    if (!still) scene.userData.earth.rotation.y += dt * .25;
    const fit = Math.max(1, 1.45 / camera.aspect), D = dist * fit;
    camera.position.set(D * Math.sin(phi) * Math.cos(theta), D * Math.cos(phi), D * Math.sin(phi) * Math.sin(theta)); 
    const lean = host.classList.contains('full') ? 4.5 : 2.6, flat = Math.sin(phi); // aim nearer the viewer so the front of the wheel stays in frame
    camera.lookAt(lean * flat * Math.cos(theta), 0, lean * flat * Math.sin(theta));
    renderer.render(scene, camera);
  }
  function set(pos) { target = pos; }
  function setBirth(p) {
    if (!T) return; birth.clear();
    for (const n in p) { const m = new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: '#f0cf7a' })); m.position.set(...at(p[n], 11.8)); birth.add(m); }
  }
  return { start, set, setBirth, select, onPick: f => onPick = f, ORDER };
})();
