# Design system

An observatory at night: a dark room, graduated brass edges, few words, no glow for its own sake. Tokens are in `src/app/globals.css`. Every component in every state is on the `/design` page.

| Token | Value | Use |
| --- | --- | --- |
| Background, panel, raised | `#050816`, `#0a1230`, `#111b42` | Surfaces |
| Text, quiet text | `#eef0fa`, `#a8b0ce` | |
| Gold | `#c6a15b` | Main action, current place, scale marks |
| Violet, violet for text | `#7c5cff`, `#b3a1ff` | The first is for shapes only, since it is too dark for small text |
| Blue | `#3fa9ff` | Focus ring, planets now |
| Supports, take care, error | `#7fd1ae`, `#f0b46a`, `#ff9a94` | Always with a word |

Contrast of every text pair is tested. **Type:** Marcellus for headings, Hanken Grotesk for text, Tiro Devanagari Hindi for planet names. **Space:** 4, 8, 12, 16, 24, 36, 56. **Corners:** 6. **Touch size:** at least 44.

## Rules

- Four kinds of information, each with its own shape and word: ○ Astronomy, ◇ Tradition, □ Your record, + Health guidance.
- "Not logged" has a dashed edge. A recorded zero does not.
- A reading is a word (Supportive, Mixed, Demanding), never a percentage.
- A section starts under a graduated edge. There are no floating cards.
- Rahu and Ketu are drawn as crossings, because they are points and not planets.
- Movement is short, follows a change, and stops with "Less motion" or the device setting.
- No streaks, no scores to lose, no fear.

The user's design package in `assets/astra/` set this direction. Its originals are unchanged. Its films, hand frame and Western wheel are not used in the app.

## Design audit of the rendered screens

Every page was opened at 390, 820 and 1440 px and looked at.

| Priority | Found | Outcome |
| --- | --- | --- |
| 1 | Planets sat on black squares | Transparent cut-outs |
| 1 | Chart and dasha labels wrong for screen readers | Rebuilt |
| 1 | Dasha buttons 16 px wide | At least 62 px |
| 1 | 3D sky cut off at both sides on a phone | Camera distance follows the screen shape |
| 2 | Saturn covered the day dial and widened the page | Moved inside the dial |
| 2 | Empty column on Today | Rearranged |
| 2 | "Go to date" in the wrong typeface; menu and view names breaking over two lines | Fixed |
| 3 | "Good night" as a greeting; tight spacing in three places | Fixed |
| 3 | Names of planets that stand close together can still touch in 3D | Open. The nearer name is kept, others return on hover or focus |
| 3 | No Hindi interface | Open |

## New look, 2026-12-27

- Background: one fixed picture of real stars around Orion and Taurus, with two soft colour fields. No blur filters, because they are slow on phones.
- Panels are solid dark blue cards with a 20 px radius and a thin light edge. This replaces the earlier graduated edges.
- Day marks: three arcs, filled by the word (Demanding 1, Mixed 2, Supportive 3), with an arrow or line inside. Colour never carries the meaning alone.
- Constellation figures and stars: `src/lib/stars.json`, made by `scripts/make-stars.mjs`.
