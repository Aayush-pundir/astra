# Astra asset kit for Muse

Everything Astra needs in pictures, videos, graphics and motion. Each prompt can be pasted as it is. **Paste the style block first, once per chat, then one prompt at a time.**

Work in this order: **A (must have) → B (good to have) → C (only for sharing outside the app).**

## Rules

1. **No text, letters, numbers or logos inside any picture or video.** Astra shows its words in three languages, so all text is added by the app.
2. **No charts, no planet positions, no zodiac wheels with symbols placed on them, no dates.** Astra draws these from real calculations. A painted chart would be wrong.
3. **Do not give Muse your birth date, birth time, birth place, kundli or screenshots of your own data.** Nothing here needs them.
4. No real people, no famous faces, no copied characters, no brand marks. People are seen from behind, far away, or as hands only.
5. Nothing that promises a result: no money rain, no wedding “guarantee”, no crying or fear.
6. Keep the original full-size files. Astra will shrink them.

## Style block (paste first)

```text
You are making assets for one app called Astra: a calm, premium night-sky companion for Indian astrology and daily life. Keep one consistent look across every asset.

LOOK: quiet observatory at night. Antique brass astronomical instruments, engraved fine lines, deep space, soft real light. Hand-crafted and precise, like a museum piece. Realistic materials with a painterly softness.
COLOURS: background midnight #050816 to navy #0A1230 and #111B42. Main accent antique gold #C6A15B. Small touches of violet #7C5CFF and sky blue #3FA9FF. Soft white #EEF0FA. Never bright rainbow colours, never neon.
LIGHT: one soft warm gold light from the upper left, cool blue fill, gentle glow. No harsh lens flare.
SHAPES: thin circles, arcs, fine tick marks, orbits. Lots of empty dark space.
NEVER: text, letters, numbers, logos, watermarks, zodiac symbols, chart grids, faces, crystal balls, tarot cards, wizards, glitter, stock-photo look, frames or borders.
```

## Sizes and formats

| Use | Size in pixels | Format |
| --- | --- | --- |
| Wide picture | 2400 × 1350 (16:9) | PNG or JPG, best quality |
| Tall picture | 1440 × 2560 (9:16) | PNG or JPG, best quality |
| Square picture | 2048 × 2048 | PNG |
| Cut-out object | 2048 × 2048, transparent background | PNG. If Muse cannot do transparent, use a flat #050816 background |
| Icon | 512 × 512 | SVG if possible, else transparent PNG |
| Video loop | 1920 × 1080 or 1080 × 1920, 24 or 30 frames per second | MP4 (H.264), no sound, under 15 MB |

Keep the names below exactly, in small letters. Then I can place each file without asking.

---

## A. Must have

### A1. Planets (9 pictures, cut-out squares)

These replace or improve the planets on the Sky, Planet and Today pages. Same size in the frame, same light from the upper left, planet filling 80% of the square, centred, whole planet visible.

Prompt pattern, change only the last line:

```text
A single celestial body, photographed like a museum model, perfectly round, centred, filling 80% of a square frame, whole body visible, lit from the upper left with a soft dark side at the lower right, fine surface detail, transparent background, no stars, no text.
Subject: [PASTE ONE LINE FROM THE TABLE]
```

| File name | Subject line |
| --- | --- |
| `planet-sun.png` | The Sun: glowing gold plasma surface, soft warm corona close to the edge |
| `planet-moon.png` | The full Moon: silver grey, true craters and dark plains, natural and realistic |
| `planet-mars.png` | Mars: rust red deserts, dark patches, small white polar cap |
| `planet-mercury.png` | Mercury: grey-brown, heavily cratered, slightly metallic |
| `planet-jupiter.png` | Jupiter: cream and amber cloud bands, one Great Red Spot |
| `planet-venus.png` | Venus: thick smooth pale gold clouds, soft swirls |
| `planet-saturn.png` | Saturn with its full rings, pale gold, rings tilted 20 degrees, everything inside the frame |
| `planet-rahu.png` | Rahu, a shadow point and not a real planet: a dark smoky violet sphere, thin gold crescent of light on the upper edge |
| `planet-ketu.png` | Ketu, a shadow point and not a real planet: a dark smoky ember-brown sphere, thin gold crescent of light on the lower edge |

### A2. Backgrounds (6 pictures)

| File name | Size | Prompt |
| --- | --- | --- |
| `bg-stars.png` | 2048 × 2048, must tile | `A seamless tileable night sky. Very small, sparse, natural stars of different brightness on flat midnight #050816. No nebula, no large stars, no pattern that shows when repeated.` |
| `bg-dawn.png` | wide | `The sky before sunrise over a dark flat horizon. Thin band of warm gold light low down, deep navy above, two faint stars left. The upper two thirds almost empty for text.` |
| `bg-day.png` | wide | `A clear deep blue late morning sky seen through a dark stone observatory opening. Calm, soft, low contrast. The centre almost empty for text.` |
| `bg-evening.png` | wide | `Dusk over a dark flat horizon. Violet to navy, last thin line of gold, first stars appearing. The upper two thirds almost empty for text.` |
| `bg-night.png` | wide | `Deep night sky with a faint, realistic Milky Way crossing the upper right corner only. The left and centre almost empty for text.` |
| `bg-night-tall.png` | tall | `Deep night sky with a faint, realistic Milky Way in the top third only. The lower two thirds dark and almost empty for text.` |

### A3. Opening scene (2 pictures, 1 video)

| File name | Size | Prompt |
| --- | --- | --- |
| `hero-astrolabe.png` | wide | `A large antique brass armillary sphere standing in a dark observatory, thin engraved rings, a small glowing gold light at its centre, a few stars through a round opening behind it. The instrument sits on the right third. The left half is dark and empty for text. No letters or numbers engraved on the brass.` |
| `hero-astrolabe-tall.png` | tall | `The same brass armillary sphere, in the lower half of a tall frame, glowing gold light at its centre. The upper half is dark sky and empty for text. No letters or numbers engraved on the brass.` |
| `hero-loop.mp4` | wide, 8 seconds, seamless loop | `Use hero-astrolabe.png as the first and last frame. The brass rings turn very slowly in different directions, the centre light breathes gently, dust floats in the light. Camera completely still. The motion must return exactly to the first frame. No sound, no text.` |

### A4. Topic pictures for the new Personal Astrologer (8 pictures, wide)

All eight must look like one family: one brass or glass object, on a dark stone surface, one soft gold light from the upper left, object on the right third, left half empty.

```text
A still life for one topic. One object on dark stone, right third of a wide frame, left half empty and dark, soft gold light from the upper left, faint stars in the darkness behind, shallow depth of field, no text, no letters, no numbers.
Object: [PASTE ONE LINE FROM THE TABLE]
```

| File name | Object line |
| --- | --- |
| `topic-career.png` | A small brass staircase spiralling up towards a point of light |
| `topic-money.png` | An antique brass balance scale, both pans level and empty |
| `topic-relationship.png` | Two thin brass rings standing upright, crossing each other without touching |
| `topic-learning.png` | An open old book with blank pages and a small brass lamp beside it |
| `topic-home.png` | A small stone doorway with warm light coming through |
| `topic-travel.png` | A brass compass with a plain dial and no letters, needle catching light |
| `topic-family.png` | Five small oil lamps in a half circle, all lit |
| `topic-inner.png` | A still bowl of dark water with one star reflected in it |

### A5. Pictures for the new tools (6 pictures, wide)

Use the same prompt pattern as A4.

| File name | Object line | Used for |
| --- | --- | --- |
| `tool-periods.png` | Nine thin brass rings lying one inside another, one of them glowing | Life periods |
| `tool-transits.png` | A brass model of planets on long thin arms, seen from the side | Moving planets |
| `tool-birthtime.png` | An old pocket watch with a blank dial and one hand, under a magnifying glass | Birth-time check |
| `tool-question.png` | One brass bell with a thread of light rising from it | One question |
| `tool-timing.png` | A brass sundial with a plain face and a long clear shadow | Choosing a time |
| `tool-proof.png` | A glass measuring cylinder and a brass ruler without marks, side by side | Checking old forecasts |

### A6. Icons (12 graphics)

```text
One line icon, 24 by 24 grid scaled to 512 by 512, single even stroke of 1.5 units, round ends and corners, no fill, one colour #C6A15B, transparent background, simple enough to read at 20 pixels. Match a thin, calm, technical style. No text.
Icon: [PASTE ONE LINE FROM THE TABLE]
```

| File name | Icon line |
| --- | --- |
| `icon-astrologer.svg` | A circle with one orbit line and a small star at the centre |
| `icon-periods.svg` | Three nested arcs, the middle one longer |
| `icon-transits.svg` | A dot moving along an arc past a second dot |
| `icon-birthtime.svg` | A clock face with a small plus and minus beside it |
| `icon-question.svg` | A speech bubble with a small star inside |
| `icon-timing.svg` | A sundial seen from above |
| `icon-proof.svg` | A target ring with a check mark |
| `icon-compare.svg` | Three thin columns of different height |
| `icon-career.svg` | A stair with three steps and a dot above |
| `icon-money.svg` | A balance scale |
| `icon-relationship.svg` | Two rings crossing |
| `icon-locked.svg` | A closed padlock with a star as the keyhole |

---

## B. Good to have

### B1. Empty screens (6 cut-out pictures)

Shown when there is nothing to show yet. Small, light, friendly.

```text
A small quiet illustration, brass and soft light, centred in a square with wide empty space around it, transparent background, fine engraved line style with gentle shading, no text.
Subject: [PASTE ONE LINE FROM THE TABLE]
```

| File name | Subject line |
| --- | --- |
| `empty-tasks.png` | An empty brass tray with one small star resting on it |
| `empty-journal.png` | A closed notebook with a ribbon and a pen |
| `empty-forecasts.png` | A sealed envelope with a plain round wax seal |
| `empty-search.png` | A small brass telescope pointing up |
| `empty-offline.png` | A lantern glowing in the dark |
| `empty-done.png` | A small sun setting behind one hill |

### B2. Videos for the app (6 loops, no sound)

| File name | Size and length | Prompt |
| --- | --- | --- |
| `loop-stars.mp4` | wide, 10 seconds, seamless | `A sparse natural star field drifting very slowly to the left. A few stars twinkle softly. Flat midnight background. First and last frame identical.` |
| `loop-stars-tall.mp4` | tall, 10 seconds, seamless | Same prompt, tall frame |
| `loop-orbit.mp4` | square, 6 seconds, seamless | `One small gold point travels once around a thin brass ring at even speed, leaving a short soft tail. Flat #050816 background, camera still. First and last frame identical.` |
| `loop-thinking.mp4` | square, 4 seconds, seamless | `Three small gold points move slowly around a common centre and glow in turn. Flat #050816 background, camera still. First and last frame identical.` |
| `clip-sunrise.mp4` | wide, 6 seconds, plays once | `Use bg-dawn.png as the first frame. The gold line on the horizon grows slowly and the stars fade. Camera still.` |
| `clip-nightfall.mp4` | wide, 6 seconds, plays once | `Use bg-evening.png as the first frame. The gold line fades and stars appear one by one. Camera still.` |

### B3. Small motions (6, for buttons and moments)

Best format: **Lottie JSON or animated SVG**. If Muse cannot make those, make a square MP4 on flat #050816 and I will rebuild the motion in code. Each is 512 × 512, thin gold lines only, plays once, ends on a still picture that makes sense alone.

| File name | Length | Motion |
| --- | --- | --- |
| `motion-saved` | 0.6 s | A thin ring draws itself closed, then a check mark appears inside |
| `motion-locked` | 0.8 s | An envelope closes and a round seal presses down softly |
| `motion-water` | 0.8 s | The water level in a plain glass rises a little and settles |
| `motion-focus-done` | 1.2 s | A ring empties completely, then one soft pulse of light |
| `motion-new-period` | 1.5 s | One ring fades out while the next larger ring brightens |
| `motion-open` | 1.5 s | Three rings turn into line and a star appears at the centre |

Use calm easing. No bounce, no shake, no confetti. Every motion will be switched off for people who choose “calm” in Settings, so the last still picture must be enough.

### B4. Surface textures (3, square, must tile)

| File name | Prompt |
| --- | --- |
| `texture-brass.png` | `Seamless tileable brushed antique brass, dark and even, very fine scratches, no reflections, no marks.` |
| `texture-stone.png` | `Seamless tileable dark navy slate, very fine grain, low contrast, no cracks.` |
| `texture-paper.png` | `Seamless tileable old Indian handmade paper, tinted dark navy, faint fibres, low contrast, no writing.` |

---

## C. For sharing outside the app

Leave clear dark space where the table says. Words are added later.

| File name | Size | Prompt |
| --- | --- | --- |
| `app-icon.png` | 1024 × 1024, no transparency, square corners | `An app icon. One thin antique gold ring with four short tick marks at top, right, bottom and left, and a small solid gold star at the exact centre, on a flat midnight #050816 background. Simple, bold enough to read at 40 pixels, no text, no border.` |
| `share-card.png` | 1200 × 630 | `Night sky with the brass armillary sphere on the right third, left two thirds dark and empty for a title.` |
| `store-back-1.png` to `store-back-5.png` | 1290 × 2796 | `Tall dark night background with one soft gold arc crossing it, very low contrast, centre empty for a phone picture.` Make five, with the arc continuing from one picture to the next |
| `promo-15s.mp4` | tall, 15 seconds | See the shot list below |
| `promo-6s.mp4` | tall, 6 seconds | Shots 1 and 5 only |

### Shot list for `promo-15s.mp4`

| Shot | Seconds | Picture |
| --- | --- | --- |
| 1 | 0 to 3 | Dark. One point of gold light appears, and thin brass rings form around it |
| 2 | 3 to 6 | Slow move past the turning rings towards a round opening full of stars |
| 3 | 6 to 9 | Two hands hold a phone at night, seen from behind the shoulder. The screen is plain dark blue and empty, because the real app screen is added later |
| 4 | 9 to 12 | Dawn light fills a quiet room. A notebook, a glass of water and a brass lamp on a table |
| 5 | 12 to 15 | The rings settle into one simple gold ring with a star at the centre, on flat midnight. Hold still for the last second |

Slow and steady camera, no fast cuts, no text, no faces. Music, if any: one soft tanpura or string note, made new or free to use.

---

## Check each file before keeping it

- [ ] No letters, numbers or symbols anywhere, even tiny ones on brass or paper
- [ ] The colours match the style block, and the background is close to #050816
- [ ] The empty side is really empty, so white text can be read on it
- [ ] Loops have no jump between the last and first frame
- [ ] Tiles show no seam when four copies are placed together
- [ ] The file name matches this list

## When they are ready

Put all files in one folder and tell me its name. I will check them, shrink them, add them to the app and test the speed. If time is short, make **A1, A3, A4 and A6** first: they change the look of Astra the most.
