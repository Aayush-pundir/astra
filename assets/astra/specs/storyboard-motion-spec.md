# ASTRA — 6s Cinematic Motion: Storyboard + Three.js Motion Spec

Master: 16:9, 6.0s, one continuous shot, no cuts, no text/logos, dark negative space left for UI.
Palette: deep midnight navy #050816 / near-black #02030A, antique gold #C6A15B, luminous violet #7C5CFF, electric blue #3FA9FF. Lighting key from upper-left throughout.

## Frame-by-frame storyboard (24fps = 144 frames)
- 0.00–1.50s (f1–36): Near-black cosmic field. Subtle distant stars fade in (opacity 0→0.6). Faint violet-blue nebula haze lower-right. Left 45% stays dark for UI. Camera static, then begins imperceptible dolly.
- 1.50–3.50s (f37–84): Luminous celestial sphere emerges centre-right (x≈0.68, y≈0.48), scale 0.92→1.0, rim light builds. Camera dollies in ~6% with easeInOutCubic. Nebula depth increases behind sphere.
- 3.50–5.00s (f85–120): Delicate antique-gold orbital ring draws on around sphere (stroke reveal 0→100%, easeOutQuart), slight tilt settle. Two small orbital points fade in on ring. Cosmic dust minimal, slow drift only.
- 5.00–6.00s (f121–144): Settle. All motion eases to near-still; final frame stable premium observatory atmosphere. Hold for loop crossfade or UI entry.

## Three.js implementation spec
- Scene: PerspectiveCamera fov 35, position z 10→9.4 over 6s (easeInOutCubic), lookAt sphere offset x +1.6 to preserve left negative space.
- Sphere: SphereGeometry(1.6, 96, 96), MeshPhysicalMaterial with planet texture, roughness 0.55, clearcoat 0.25; fresnel rim shader (violet→electric blue) additive, intensity animated 0→0.85 in 1.5–3.5s.
- Ring: TorusGeometry(2.35, 0.006, 16, 256) or LineLoop with gold material; reveal via shader clip angle uniform uReveal 0→1 (3.5–5s, easeOutQuart); tilt x 1.15rad, z -0.18rad settling ±0.02rad.
- Stars: Points, ~900 points, size attenuation, opacity 0→0.6 (0–1.5s), no twinkle above 0.05 amplitude.
- Nebula: large plane/sprite with radial-gradient shader, violet #7C5CFF to electric blue #3FA9FF, opacity ≤0.28, slow uv drift 0.002/s.
- Dust: Points ~250, size 0.01–0.03, drift upward 0.01 units/s, opacity ≤0.35. No bursts.
- Post: UnrealBloomPass strength 0.55, radius 0.6, threshold 0.72; vignette shader darkening left third extra 12% for UI legibility.
- Timeline: single master clock t 0–6s; all tweens easeInOutCubic except ring reveal easeOutQuart; loop by crossfading last 0.4s to first frame or holding final frame under UI.
- Performance: cap pixelRatio 2, pause when tab hidden, prefers-reduced-motion → show final frame still.
- Audio (optional, not baked): soft sub pad swell 0–6s, no percussive hits; keep UI sound separate.
