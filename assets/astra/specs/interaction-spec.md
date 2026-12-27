# ASTRA interaction + hydration motion specs

## 4-second planet selection interaction
Storyboard: frame 1 normal planet, frame 2 brighter + ring appearing + camera closer, frame 3 final bright planet + complete ring + information area prominent.
- 0.0–0.7s: planet brightness 1.0→1.18, easeOutCubic. Rim light intensity +25%.
- 0.5–2.0s: gold orbital ring reveal angle 0→360°, easeOutQuart, opacity 0→0.9.
- 0.8–3.2s: camera dolly z 8.5→6.4, easeInOutCubic, lookAt planet offset right, fov 42 constant.
- 2.2–3.6s: information area left glow opacity 0→1, translateX -12px→0, easeOutCubic. DOM UI, no baked text.
- 3.6–4.0s: settle, ring rotation 0.5°/s, planet breathing glow ±2%.
Three.js: sphere ShaderMaterial fresnel, torus ring with uReveal discard shader, Points stars 700, nebula fbm plane, bloom 0.45/0.65/0.75, ACES tone mapping, reduced-motion final frame.

## 1.5-second hydration droplet micro-animation
Sprite-free web recommendation: use CSS/SVG for product UI, Three.js only for hero moments.
- CSS/SVG: droplet path with clipPath, inner water rect/path translateY from 100% to target fill, wave path animated with two sine layers, transition 900ms cubic-bezier(0.22,1,0.36,1), return/settle 600ms easeOut. Gold ring stroke-dashoffset progress. Glass highlight pseudo-element, backdrop blur panel dark navy.
- Liquid realism: water surface wave amplitude 3px decaying to 0.5px, meniscus highlight, inner shadow, refraction fake via gradient + blur.
- Particles: max 12 CSS dots, opacity 0.25, rise 18px, stagger 40ms, then fade.
- State: fill level driven by recorded ml / goal, animate delta only, aria-live text in DOM, no baked numbers.
- Three.js option: lathe droplet geometry, MeshPhysicalMaterial transmission 0.92 thickness 1.2 roughness 0.08, inner liquid mesh clipped by plane shader uniform uFill, wave vertex displacement, gold torus base, bloom low. Pause offscreen, pixelRatio cap 2, fallback CSS droplet.
- Timing: 0–0.25s droplet scale 1→1.03 easeOut, 0.15–1.05s fill rise easeInOutCubic, 1.05–1.5s wave settle and scale return 1.0 seamless resting state.
