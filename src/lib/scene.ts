import * as T from 'three';
/** The 3D picture. It draws what it is given and calculates no astronomy. It renders only when something changes. */
export interface Dot { id: string; x: number; y: number; z: number; size: number; art: string | HTMLCanvasElement; ring?: number }
export interface Frame { dots: Dot[]; zodiac: number | null; marks: [number, number, number][]; picked: string }
export interface Scene { show(f: Frame): void; still(v: boolean): void; stats(): { frames: number; ms: number; slowest: number; textures: number; geometries: number; triangles: number }; end(): void }
export function openScene(host: HTMLElement, label: (id: string) => HTMLElement | null, lost: () => void): Scene {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.outputColorSpace = T.SRGBColorSpace; host.prepend(gl.domElement); gl.domElement.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.1, 400), loader = new T.TextureLoader(), art = new Map<string | HTMLCanvasElement, T.Texture>(), balls = new Map<string, T.Sprite>(), rings = new T.Group(), marks = new T.Group(), wheel = new T.Group(); scene.add(rings, marks, wheel);
  let theta = -1.1, phi = 1.02, far = 27, last: Frame | null = null, raf = 0, calm = false, count = 0, total = 0, slowest = 0, before = 0, glide = 0; const ac = new AbortController(), { signal } = ac;
  const line = (r: number, c: string, o: number) => { const p = Array.from({ length: 161 }, (_, i) => new T.Vector3(r * Math.cos((i * Math.PI) / 80), 0, -r * Math.sin((i * Math.PI) / 80))); return new T.Line(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: c, transparent: true, opacity: o })); };
  const segments = (p: number[], c: string, o: number) => new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.LineBasicMaterial({ color: c, transparent: true, opacity: o }));
  { // fixed, made-up background stars: decoration, and the page says so
    const p: number[] = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { const z = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - z * z), d = 90 + r() * 60; p.push(q * Math.cos(a) * d, z * d, q * Math.sin(a) * d); }
    scene.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.PointsMaterial({ color: '#8f9cc8', size: 0.35, transparent: true, opacity: 0.6 })));
  }
  const clear = (g: T.Group) => { for (const o of [...g.children] as T.Line[]) { o.geometry.dispose(); (o.material as T.Material).dispose(); g.remove(o); } };
  const tex = (a: string | HTMLCanvasElement) => { let t = art.get(a); if (!t) { t = typeof a === 'string' ? loader.load(a, draw) : new T.CanvasTexture(a); t.colorSpace = T.SRGBColorSpace; art.set(a, t); } return t; };
  const place = () => { const D = far * Math.max(1.1, 1.38 / cam.aspect); cam.position.set(D * Math.sin(phi) * Math.cos(theta), D * Math.cos(phi), D * Math.sin(phi) * Math.sin(theta)); cam.lookAt(0, 0, 0); };
  function paint(t: number) {
    raf = 0; if (!last || !host.clientWidth) return; const dt = before ? t - before : 0; if (dt > 0 && dt < 250) { count++; total += dt; slowest = Math.max(slowest, dt); } before = t; if (glide && !calm) { theta += glide; glide *= 0.93; if (Math.abs(glide) < 0.0003) glide = 0; }
    place(); gl.render(scene, cam); const w = host.clientWidth, h = host.clientHeight, v = new T.Vector3(), used: [number, number, number][] = [];
    for (const d of [...last.dots].sort((a) => (a.id === last!.picked ? -1 : 1))) { const el = label(d.id); if (!el) continue; v.set(d.x, d.y, d.z).project(cam); const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h, wide = d.id.length * 4 + 6; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; const hit = used.some(([a, b, c]) => Math.abs(a - x) < c + wide && Math.abs(b - y) < 17); el.toggleAttribute('data-hush', hit); if (!hit) used.push([x, y, wide]); }
    if (glide) draw();
  }
  function draw() { if (!raf) raf = requestAnimationFrame(paint); }
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); }, seen = new ResizeObserver(fit); seen.observe(host);
  const ps = new Map<number, [number, number]>(); let pinch = 0; const zoom = (d: number) => { far = Math.max(12, Math.min(46, d)); };
  host.addEventListener('pointerdown', (e) => { ps.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; glide = 0; }, { signal });
  addEventListener('pointermove', (e) => { const p = ps.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ps.set(e.pointerId, [e.clientX, e.clientY]); if (ps.size === 1) { theta += dx * 0.006; glide = dx * 0.002; phi = Math.max(0.05, Math.min(1.5, phi - dy * 0.005)); } else { const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom((far * pinch) / d); pinch = d; } draw(); }, { signal });
  for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => { ps.delete(e.pointerId); pinch = 0; if (glide) draw(); }, { signal });
  host.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(far * (1 + e.deltaY * 0.004)); draw(); }, { signal, passive: false });
  host.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (k && e.target === host) { e.preventDefault(); theta += k[0]; phi = Math.max(0.05, Math.min(1.5, phi + k[1])); draw(); } else if (e.target === host && (e.key === '+' || e.key === '-')) { zoom(far * (e.key === '+' ? 0.9 : 1.1)); draw(); } }, { signal });
  gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost(); }, { signal });
  let key = '';
  return {
    show(f) {
      last = f; const k = JSON.stringify([f.zodiac, f.dots.map((d) => d.ring?.toFixed(3)), f.picked]);
      if (k !== key) { key = k; clear(rings); clear(wheel); for (const d of f.dots) if (d.ring) rings.add(line(d.ring, d.id === f.picked ? '#c6a15b' : '#5b69a6', d.id === f.picked ? 0.9 : 0.45)); if (f.zodiac) { const R = f.zodiac, p: number[] = [], q: number[] = []; for (let i = 0; i < 72; i++) { const a = (i * Math.PI) / 36, o = i % 6 ? R + 0.35 : R + 1.7; (i % 6 ? p : q).push(R * Math.cos(a), 0, -R * Math.sin(a), o * Math.cos(a), 0, -o * Math.sin(a)); } wheel.add(line(R, '#c6a15b', 0.8), line(R + 1.7, '#c6a15b', 0.45), segments(p, '#7280b8', 0.9), segments(q, '#c6a15b', 0.7)); } }
      clear(marks); if (f.marks.length) { const p = f.marks.flatMap(([x, y, z]) => [x, y - 0.35, z, x, y + 0.35, z, x - 0.25, y, z, x + 0.25, y, z]); marks.add(segments(p, '#7fd1ae', 1)); }
      const ids = new Set(f.dots.map((d) => d.id)); for (const [id, s] of balls) if (!ids.has(id)) { scene.remove(s); s.material.dispose(); balls.delete(id); }
      for (const d of f.dots) { let s = balls.get(d.id); if (!s) { s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); balls.set(d.id, s); scene.add(s); } const m = tex(d.art); if (s.material.map !== m) { s.material.map = m; s.material.needsUpdate = true; } s.position.set(d.x, d.y, d.z); const k2 = d.size * (d.id === f.picked ? 1.25 : 1); s.scale.set(k2, k2, 1); }
      draw();
    },
    still(v) { calm = v; if (v) glide = 0; },
    stats: () => ({ frames: count, ms: count ? total / count : 0, slowest, textures: gl.info.memory.textures, geometries: gl.info.memory.geometries, triangles: gl.info.render.triangles }),
    end() { cancelAnimationFrame(raf); ac.abort(); seen.disconnect(); clear(rings); clear(marks); clear(wheel); art.forEach((t) => t.dispose()); balls.forEach((b) => b.material.dispose()); gl.dispose(); gl.domElement.remove(); },
  };
}
