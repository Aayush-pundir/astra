# ASTRA — 6-second cinematic motion concept

16:9 master, seamless, no text/logo, dark negative space left for UI.

## Frame-by-frame storyboard (24 fps, 144 frames)
- 0.0–0.8s (frames 1–19): Near-black midnight navy. Subtle distant stars fade in, opacity 0→0.55. Nebula violet/blue glow breathes in from right edge. Camera static.
- 0.8–2.0s (20–48): Luminous celestial sphere emerges centre-right, scale 0.82→1.0, rim light electric blue upper-left, antique gold terminator warmth. Cosmic dust sparse, slow drift.
- 2.0–3.4s (49–82): Delicate gold orbital ring draws itself around sphere, stroke reveal clockwise, slight tilt, second faint ring at 35% opacity. Camera dolly-in begins, easeInOutCubic.
- 3.4–4.8s (83–115): Camera gently moves toward object, focal length feel 35→50mm, parallax stars slower than nebula. Ring settles, small gold node point travels ring and fades.
- 4.8–6.0s (116–144): Motion settles into premium observatory atmosphere. Sphere breathing glow ±3%, ring rotation 0.5°/s, stars twinkle minimal. Final frame matches hero visual composition for UI overlay. Loop point: fade nebula intensity back to frame 1 values over last 12 frames if looping.

## Motion specification for Three.js
- Renderer: WebGL, antialias, ACESFilmicToneMapping, exposure 1.05, outputColorSpace SRGB.
- Camera: PerspectiveCamera fov 42, position z 8.5→6.8 over 3.4–4.8s, easeInOutCubic; lookAt sphere offset x +1.15 to preserve left negative space.
- Sphere: SphereGeometry radius 1.35, 128 segments. ShaderMaterial fresnel rim electric blue #3B82F6 to violet #7C3AED, base deep navy, gold specular terminator #C9A227. Slow rotation y 0.02 rad/s.
- Orbital ring: TorusGeometry radius 2.05, tube 0.006, gold MeshBasicMaterial transparent; draw reveal via shader discard by angle uniform uReveal 0→1 during 2.0–3.4s easeOutQuart. Tilt x 1.18 rad, z -0.18.
- Nebula: large plane behind z=-6, custom fbm shader violet/blue, opacity 0→0.5 first 0.8s, slow uv drift 0.004/s. No texture text.
- Stars: Points ~900, size attenuation, opacity 0.55, depthWrite false, subtle twinkle via sin(time+phase)*0.08.
- Dust: Points ~220 near sphere, opacity 0.18, slow upward drift, wrap bounds.
- Post: UnrealBloomPass strength 0.55 radius 0.7 threshold 0.72; vignette shader dark edges.
- Timeline: single clock, normalised t 0–6s, all easings named functions; pause on document hidden; respect prefers-reduced-motion by rendering final frame static.
- Performance: pixelRatio min(devicePixelRatio,2), pause offscreen, fallback static hero image if WebGL unavailable.
- UI safe area: left 42% frame kept dark, no object intrusion; text/UI rendered in DOM, never baked into canvas.
