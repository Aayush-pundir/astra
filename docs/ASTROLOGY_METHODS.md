# Astrology methods

How each value is calculated, by which method, and how it is tested. Astronomy is measured fact. Interpretation is tradition. The two are stored and shown separately.

## Authority for each calculation

| Calculation | Authority | Checked against | Tolerance |
| --- | --- | --- | --- |
| Planet, Moon and node longitudes | Swiss Ephemeris 2.10.03 with its own files, 1800 to 2399 | JPL Horizons [A6] | 1 arcsecond for planets, 2 for the Moon |
| Independent cross-check in tests | Astronomy Engine, about 1 arcminute [A8] | Swiss Ephemeris | 2 arcminutes |
| 3D display | Same engine, no interpolation | Same values | exact |
| Local time to UTC | IANA time zone database [A7] | Known transitions | exact |
| Ayanamsa, houses, ascendant | Swiss Ephemeris [A3] | Printed kundli and reference charts | 1 arcminute |
| Tithi, nakshatra, yoga, karana | Our code on the longitudes above | One printed kundli and the earlier app; **Rashtriya Panchang not checked yet** | 1 minute of time |
| Vargas, dashas, ashtakavarga | Our code | Worked examples and a printed kundli | exact sign or bindu; dashas 1 day for the same settings |

The Swiss Ephemeris files differ from DE441 by at most 1.7 milliarcseconds [A1]. The limit on accuracy is birth time: the ascendant moves about 1° every 4 minutes.

## Default settings

| Setting | Default | Alternatives |
| --- | --- | --- |
| Zodiac | Sidereal | Tropical, for the Western section only |
| Ayanamsa | Lahiri | Krishnamurti for KP; Raman; Fagan-Bradley |
| Houses | Whole sign for Parashari; Placidus for KP | Others by request |
| Position | Geocentric, apparent | Topocentric, which mainly affects the Moon |
| Node | Mean | True |
| Dasha year | 365.25 days | 360 or 365.2422 days |
| Day start | Local sunrise for panchang | none |

Each locked reading stores the engine, ephemeris and formula version. The settings are in the profile. The time zone version is the browser's and is not stored.

**Ayanamsa.** The committee's definition is 23°15′00″ on 21 March 1956 [A12]. Swiss Ephemeris offers several Lahiri variants and calls its main one the official value used by the Indian Astronomical Ephemeris since 1985 [A3]. The current app's straight-line formula gives 23°14′29″ for that date, about half an arcminute lower.

**Houses near the poles.** Placidus cusps cannot be computed beyond the polar circles. Swiss Ephemeris returns an error and Porphyry cusps [A3, A4]. The app must show that notice and never swap silently.

## Birth time and zones

1. Store what the user typed, the place, the zone name, the UTC result and the database version.
2. The database warns that much pre-1970 data is unreliable and that the database is not authoritative [A7].
3. India ran on UTC+6:30 from 1 October 1941 to 14 May 1942 and from 1 September 1942 to 14 October 1945, as read from the 2026a release on this machine. Kolkata, Mumbai and Chennai local times before 1945 need a warning.
4. A time that occurred twice or never, because clocks changed, must be put to the user.
5. If birth time is unknown, hide lagna, houses and fine vargas. Do not assume noon.

## Traditions kept apart

| Module | Contents | First release |
| --- | --- | --- |
| Parashari | Rashi, 16 vargas, Vimshottari, ashtakavarga, gochara, drishti | yes |
| Panchang | Five limbs, sunrise, Rahu Kalam, Abhijit, hora | yes |
| KP | Placidus cusps, star and sub lords | yes, own ayanamsa |
| Jaimini | Movable karakas, Chara dasha (BPHS 46, 50 and 51), arudha | yes, one round of twelve signs |
| Tajika | Annual chart, Muntha, Ithasala | yes, from Raman |
| Yogini, Sade Sati, doshas | Timing and conventions | yes, labelled |
| Western | Profection, releasing, progressed Moon, solar arc, transits, solar return, horary | yes, kept apart |
| Numerology | Birth and name numbers | labelled as a modern system |
| Lal Kitab, Nadi | Rules differ or cannot be verified | not until sources are read |

Each module has its own code, settings and source list. A combined view may show them side by side. It must never average them.

## Prediction methods (phases 45 to 59)

Code: `src/engine/predict`, version `rules 1`. Twelve methods run separately and each names its tradition, source and whether its rule was read in a text. `combine.ts` never adds them into a score.

- **Window:** the times when the most separate *families* of method point at a subject. Methods that share a clock count once (Vimshottari with KP; the yearly charts together; the two progressions together).
- **Refusal:** no time is given with fewer than two families, when a needed input is missing, or when the times cover more than half of the span.
- **Chance:** the share of time covered is shown beside every window. It is the hit rate of a random day.
- **Confidence:** always "not known" beside a prediction. The person’s own results are on `/proof`, and no overall share is shown under 20 clear answers.
- **Birth time:** `rectify.ts` compares nearby times on six or more dated events, against 200 random sets of dates, and answers "no time stands out" unless one does. The recorded time is never changed.
- **Question charts:** KP, Lilly and Prasna Marga give three separate answers. The question, moment and place are locked, and a repeat within 30 days is refused.
- **Known choices:** chara years use "count minus one"; Lilly's triplicity, term and face are not used; Yamaganda, Gulika and wedding rules are not included.

## Daily score

The score is **our own formula**, not a classical one. It weighs traditional factors such as tara bala, Moon house and transits. The weights are our judgement. The screen must say so, list each factor, and keep the version number. It must never appear as a probability.

## What the app achieves

See `ACCURACY_REPORT.md`.

## Not claimed

No calculation here shows that a prediction will come true. Accuracy figures describe positions in the sky only.

## Laghu Parashari rules for periods (rules 2)

Read in the edition [T25]; the scan has reading errors, so unclear verses were checked against the Hindi meaning. Code: `src/engine/predict/laghu.ts`, tests: `tests/unit/laghu.test.ts`.

- Lords of the 5th and 9th are good; lords of the 3rd, 6th and 11th are hard (1, v6). Lords of the 2nd and 12th act by company and place, so nothing is said of them alone (1, v8).
- A gentle planet that rules an angle holds back its good, a harsh one its harm (1, v7). A planet that rules an angle and a trine, and no hard house, joins the two (1, v12; 2, v1 to 3).
- The 8th lord is hard, unless it also rules the rising sign. The Sun and the Moon are free of this (1, v9 to 11).
- Rahu and Ketu act by their house and company (1, v13).
- Two planets are tied by exchange, by looking at each other, by one sitting in the sign of the other and being seen by it, or by sitting together (2, v1).
- A planet shows its special result in the sub-periods of planets tied to it, not in its own (4, v1 to 2). Angle and trine lords help each other only when tied (4, v4). In the main period of a hard planet, an untied good planet strains and a tied one gives mixed results (5, v1 to 2).
- Our own choices: the Moon counts as gentle when more than half lit (the text says full), and a trine lord that also rules a hard house is called mixed.
