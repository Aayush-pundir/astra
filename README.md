# Astra

A private daily companion: your sky, your kundli and a record of your life. It shows what each astrology tradition says about a time ahead, locks it, and checks it later. It promises nothing.

![Your astrologer](docs/screens/astrologer.jpg)

| Today | Sky | Lessons |
| --- | --- | --- |
| ![Today](docs/screens/today.jpg) | ![Sky](docs/screens/sky.jpg) | ![Lessons](docs/screens/lessons.jpg) |

- **Kundli and sky:** positions from Swiss Ephemeris, checked against NASA JPL Horizons.
- **Twelve timing methods, kept apart:** Vimshottari, Chara dasha, KP, Varshaphal, profection, transits and more. Each one names its tradition and source.
- **Question charts, muhurta, matching, birth-time check, and 16 lessons** that teach you to read a chart.
- **English, Hindi and Hinglish.** Records stay on your device.

## Does astrology work?

Astra tests itself. Seven rules that need only a birth date were checked on 277,390 people from Wikidata with a dated wedding or public office. **No rule did better than chance.** The plan was written before the results were seen: [plan](docs/PUBLIC_TEST_PLAN.md), [results](docs/ACCURACY_REPORT.md). All twelve timing methods and seven Vedic profession rules were then checked on births with a recorded time (4,081 dated events; 21,159 births for the profession rules). None held either: [timing plan](docs/PUBLIC_TEST_PLAN_TIMED.md), [profession plan](docs/PUBLIC_TEST_PLAN_NATAL.md). The rules in use, their sources and the known gaps are in the [accuracy audit](docs/ACCURACY_AUDIT.md). Treat every reading as tradition, not as fact, and never as medical, legal or money advice.

## Open it

```bash
npm install && npm run build
```

```bash
npm run astra
```

Then open http://127.0.0.1:3427. Chat needs the `claude` command to be signed in on this Mac. Everything else works without it, also offline after the first visit.

| Folder | Contents |
| --- | --- |
| `src/engine/` | Calculations. No AI |
| `src/lib/` | Records, sync, encryption, assistant rules, self-test |
| `src/components/`, `src/app/` | Screens |
| `src/claude/` | Single-page version for claude.ai: `npm run build:claude` |
| `database/` | Migration for the optional online copy |
| `tests/` | `npm test` for calculations, data and safety; `npm run test:screens` for real browsers |
| `docs/` | Start with [PROJECT_STATUS](docs/PROJECT_STATUS.md) |
| `legacy/` | Grahika, the earlier app. Open `legacy/index.html` |

No birth details are stored in this repository. The sample chart is an invented person.

Licence: AGPL-3.0-or-later, as the free Swiss Ephemeris licence requires. Swiss Ephemeris is by Astrodienst AG. The pictures and the film are AI-generated and are not covered by the AGPL; check their terms before you reuse them. Star data: see `docs/licences`.
