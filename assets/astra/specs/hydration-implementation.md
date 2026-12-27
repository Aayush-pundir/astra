# ASTRA hydration micro-animation — sprite-free web implementation

Deliverable: `astra-hydration-1.5s.mp4` (720×720, 1.5s, 24fps, silent, loop-ready resting start/end).

## Recommended production approach: Three.js shader, no sprites
- Droplet shell: LatheGeometry teardrop profile, MeshPhysicalMaterial transmission 1, thickness 0.6, roughness 0.05, ior 1.33, clearcoat 1. Environment: small generated PMREM room/gradient for reflections, no HDR download needed.
- Water: same lathe scaled 0.96, custom ShaderMaterial clipping by uniform uLevel (0..1) with sine surface wave: discard fragments above level + sin(x*8 + time*6)*0.012. Colour gradient electric blue #2563EB core to cyan rim, fresnel glow.
- Gold ring: TorusGeometry radius 1.05 tube 0.015, MeshStandardMaterial color #C9A227 metalness 1 roughness 0.28, slight emissive.
- Background: CSS radial-gradient deep navy #050914 to near-black; canvas transparent alpha true so UI themes can change.
- Animation on record: animate uLevel from current to target over 900ms easeOutCubic, wave amplitude decays exp(-t*3), then settle 600ms; total 1.5s, returns to resting wave state (level stays at recorded value; loop preview returns to start). Use requestAnimationFrame only during animation, idle static otherwise.
- Particles: optional 40 Points, opacity 0.25, only during fill, fade out by end.
- Accessibility/performance: prefers-reduced-motion renders final level instantly; pixelRatio capped 2; pause when offscreen via IntersectionObserver; fallback to MP4/WebM or static droplet image if WebGL unavailable.
- No text/numbers in canvas; amount and labels stay in DOM for localisation and screen readers.

## CSS-only fallback
SVG droplet clipPath + two layered wave paths translating vertically with transform and 1.5s cubic-bezier(0.22,1,0.36,1); gold ring as border/ellipse. Cheaper, less realistic refraction.
