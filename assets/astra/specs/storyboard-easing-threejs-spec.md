# ASTRA — 4-second planet selection interaction

Master: 16:9, 4.000s, 24fps, one continuous shot. Selected planet centre-right, information area left, no baked text.

## Storyboard frames (extracted from delivered cut)
- `frame-0.3.jpg` — Rest state. Saturn dimmer, deep midnight navy, subtle stars, left side dark and empty.
- `frame-1.2.jpg` — Selection begins. Planet brightness and upper-left rim light rise gradually, no flash.
- `frame-2.2.jpg` — Thin antique-gold orbital ring drawing around planet; camera dolly under way.
- `frame-3.2.jpg` — Camera closer; left information panel glow becoming prominent, blank translucent violet/blue shape.
- `frame-3.9.jpg` — Stable final frame. Bright planet centre-right, complete gold ring, clean blank information area left, ready for DOM UI text.

## Timeline and easing curves
All values normalised; implement with one master clock, t in seconds.

| Phase | Time | Property | From → To | Easing |
|---|---:|---|---|---|
| Rest | 0.0–1.0 | planet exposure / key light | 0.72 → 0.78 | easeOutSine |
| Brighten | 1.0–2.2 | key light intensity | 1.00 → 1.45 | easeInOutCubic |
| Brighten | 1.0–2.2 | fresnel rim strength | 0.35 → 0.75 | easeInOutCubic |
| Ring reveal | 1.4–2.8 | ring uReveal angle | 0 → 1 | easeOutQuart |
| Ring fade | 1.4–1.9 | ring opacity | 0 → 0.9 | easeOutSine |
| Camera dolly | 1.8–3.6 | camera z | 8.6 → 6.7 | easeInOutCubic |
| Camera drift | 1.8–3.6 | camera x | 0.00 → 0.18 | easeInOutCubic |
| Info panel | 2.4–3.8 | panel opacity | 0 → 1 | easeOutCubic |
| Info panel | 2.4–3.8 | panel translateX | -24px → 0 | easeOutCubic |
| Settle | 3.6–4.0 | all motion | velocity → 0 | easeOutSine |

Easing definitions:
```ts
const easeInOutCubic = (x:number)=> x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2;
const easeOutQuart   = (x:number)=> 1-Math.pow(1-x,4);
const easeOutCubic   = (x:number)=> 1-Math.pow(1-x,3);
const easeOutSine    = (x:number)=> Math.sin(x*Math.PI/2);
const clamp01 = (x:number)=> Math.min(1, Math.max(0,x));
const phase = (t:number,a:number,b:number)=> clamp01((t-a)/(b-a));
```

## Camera movement
- PerspectiveCamera fov 42, near 0.1 far 100.
- Start position (0, 0.12, 8.6), end (0.18, 0.05, 6.7). LookAt fixed target (1.15, 0, 0) so planet stays centre-right and left 42% remains UI-safe.
- No roll, no shake, no FOV punch. Parallax only from dolly: stars z=-14 move least, nebula z=-7, dust z=-2.
- Reduced motion: skip timeline, render t=4 final state, panel opacity 1.

## Three.js implementation specification
- Renderer: WebGLRenderer antialias, ACESFilmicToneMapping exposure 1.05, outputColorSpace SRGBColorSpace, pixelRatio min(devicePixelRatio, 2).
- Planet: SphereGeometry(1.35, 128, 128), MeshStandardMaterial with generated texture or ShaderMaterial; roughness 0.85, metalness 0. DirectionalLight upper-left (-4,3,5), intensity animated 1.0→1.45. Ambient/hemisphere deep navy 0.25. Fresnel rim shader pass electric blue #3B82F6 to violet #7C3AED, strength animated 0.35→0.75. Slow rotation y 0.015 rad/s, pauses not required.
- Saturn rings: RingGeometry inner 1.65 outer 2.55, custom radial alpha texture, double side, tilt x 1.25 z -0.12, receive soft shadow feel via gradient, no hard game-like glow.
- Orbital selection ring: TorusGeometry(2.15, 0.006, 16, 256) or LineLoop with shader; antique gold #C9A227; uReveal discard by angle for draw-on; tilt x 1.18 z -0.18; opacity animated; one small gold node sphere r=0.025 travelling reveal head, fades out at t=3.2.
- Stars: Points 900, radius shell 18–30, size 0.035 sizeAttenuation, opacity 0.55, depthWrite false.
- Nebula: PlaneGeometry 40x22 at z=-8, fbm fragment shader violet #4C1D95 / electric blue #1D4ED8 on near-black navy #050816, opacity 0.5, uv drift 0.003/s.
- Dust: Points 180 near planet, opacity 0.14, slow drift, no burst.
- Post: EffectComposer, RenderPass, UnrealBloomPass strength 0.45 radius 0.65 threshold 0.78, vignette shader. Keep bloom restrained; instrument, not game.
- Information area: DOM element, not canvas. Absolute left 5%, top 12%, width 30%, height 72%, border-radius 28px, background linear-gradient violet/blue at 18–28% alpha, backdrop-filter blur(18px), 1px border rgba(201,162,39,.35). Animate opacity/transform with CSS or GSAP using same phase timing; text fades in only after 3.2s in real product, never baked into render.
- Interaction states: idle t=0 rest; selected triggers timeline once; deselect reverses with same easings at 0.7x duration; interruptible by storing current values and tweening from them, never snapping.
- Performance/accessibility: pause when offscreen or document hidden; fallback static final-frame image if WebGL unavailable; aria-live announcement handled by DOM, canvas aria-hidden.
- Colour tokens: bg #050816, navy #0A1230, gold #C9A227, violet #7C3AED, electric blue #3B82F6, text-safe dark panel rgba(10,18,48,.72).
