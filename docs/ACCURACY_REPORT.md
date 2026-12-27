# Accuracy and limitations

2026-12-27. Reproduce with `npm test`. "Accurate" here means positions in the sky and faithful use of a stated rule. **Nothing here shows that a prediction comes true.**

## Measured

| What | Compared with | Result |
| --- | --- | --- |
| Sun, Moon, planets, 223 dates each, 1900 to 2100 | JPL Horizons | Mean error at most 0.234″, largest 0.490″ |
| Two independent libraries | Swiss Ephemeris and Astronomy Engine | Within 20.2″ |
| Lahiri ayanamsa, 21 March 1956 | Official 23°15′00″ | 23°15′00.8″ |
| Solar-system view, 1900 to 2100 | Second library | Within 0.03° and 0.1% of distance |
| Daily reading rules | Earlier app, 12 charts on 12 days | 144 of 144 the same |
| Clock changes | Repeated times, skipped times, India's wartime clock | All correct, and the person is asked where a time is unclear |
| Dashas, vargas, ashtakavarga | Structural checks: no gaps, signs in range, total of 337 | Pass |
| One printed kundli, checked by hand and not saved | Printed values | Agrees within an arcminute; same tithi, yoga, karana and nakshatra |

## Test of timing rules on public records

Run once on 2026-12-27, exactly as fixed beforehand in [PUBLIC_TEST_PLAN](PUBLIC_TEST_PLAN.md). Data: Wikidata, 53,463 people with a dated wedding and 223,927 with a dated public office, born 1900 to 1990. Each cell is "true at the event / expected by chance".

| Event | Rule | First part (digits 0 to 6) | Check part (7 to 9) | Decision |
| --- | --- | --- | --- | --- |
| Wedding | Jupiter in a good place from the Moon | 41.61% / 41.67% | 41.17% / 41.71% | no effect found |
| Wedding | Saturn in a good place from the Moon | 25.1% / 24.95% | 25.46% / 25.01% | no effect found |
| Wedding | Sade Sati | 24.93% / 25.01% | 24.43% / 24.69% | no effect found |
| Wedding | Jupiter in or looking at the 7th from the Moon | 33.15% / 33.34% | 33.66% / 33.44% | no effect found |
| Wedding | Jupiter in a soft aspect | 8.37% / 8.35% | 8.49% / 8.34% | no effect found |
| Wedding | Saturn in a hard aspect | 6.43% / 6.66% | 6.23% / 6.65% | no effect found |
| Wedding | Personal year number | 22.28% / 22.23% | 22.71% / 22.26% | no effect found |
| Public office | Jupiter in a good place from the Moon | 41.41% / 41.68% | 41.27% / 41.62% | no effect found |
| Public office | Saturn in a good place from the Moon | 24.84% / 25.02% | 24.7% / 25.03% | no effect found |
| Public office | Sade Sati | 25.19% / 24.95% | 25.02% / 25.03% | no effect found |
| Public office | Jupiter in a soft aspect | 8.35% / 8.35% | 8.39% / 8.35% | no effect found |
| Public office | Saturn in a hard aspect | 6.68% / 6.67% | 6.63% / 6.67% | no effect found |
| Public office | Personal year number | 22.3% / 22.21% | 22.27% / 22.2% | no effect found |

**No rule did better than chance.** With this many people a real effect of about one or two percentage points would have been seen for most rules. Rules that need a birth time are tested in the next section. People whose Moon changed sign near their birthday are left out of the Moon rules. The code was first run on invented random dates and rightly found nothing. Code: `research/public-test`.

## Methods that need a birth time, tested on recorded births

Plans, full tables and limits: [timing](PUBLIC_TEST_PLAN_TIMED.md), [profession in the birth chart](PUBLIC_TEST_PLAN_NATAL.md). Each plan was fixed before its result was seen; the timing plan was committed first (`d9d8d40`).

| Test | People | Result |
| --- | --- | --- |
| All 12 timing methods, and two combined rows, on real dates of weddings, offices, awards and first children | 4,081 dated events, birth time recorded | **None of 53 rows held** |
| Vedic planet of livelihood, and the planet in the 10th house, against profession | 21,159 births | **None of 7 rules held.** Priests could not be tested |
| Gauquelin's Western claims, planet just risen or at its highest | same | Saturn for scientists and physicians held (26.0% against 21.4% in the check part). Mars, Jupiter and the Moon did not. The claim came from mostly these records, so this is not independent evidence |

So Astra calls its confidence “not shown to work”, on the astrologer page and in chat. This does not test an astrologer's own judgement of a whole chart.

## Differences found, and what was done

| Difference | Finding | Action |
| --- | --- | --- |
| Uranus was 10′ from the printed kundli | The old app was part of it. The printed value is also about 5′ from JPL | Now matches JPL |
| Ayanamsa was 31″ low | Straight-line formula in the old app | Replaced |
| Unticking the last food recorded "nothing eaten" | Missing was turned into a zero | Fixed and tested |
| An entry made just before closing the page could be lost | Found by a browser test | Fixed and tested |

## Assumptions the user should know

- Birth time matters most: the lagna moves about 1° in 4 minutes.
- The daily score and its weights are ours. The texts give directions, not numbers. The reading is taken at local noon.
- Whole-sign houses, mean node and a 365.25-day year are choices. Other schools differ. Changeable in Settings, except houses.
- Mangal dosha follows common convention, not a checked verse. Kaal Sarp was not found in the parts of BPHS that were read. Both are labelled.
- Passages are our paraphrases of 9 verses of Phaladeepika, chapter 26. Every source number used in the research files points to a registered source (82 of 83 registered sources are used). **No astrology book was read in full, and nothing here rests on "1,000 books".**
- Health guidance is two general lines: sleep (AASM and SRS, 2015) and activity (WHO, 2020). Neither uses the chart.

## Not checked

- Panchang end times against the Rashtriya Panchang.
- KP sub lords and Yogini dates against a second program with the new ephemeris.
- Clock history before 1970 beyond the cases above.
- Numerology, Western and Chinese methods from the old app were not carried over. They remain in `legacy/`.
- Whether answers from the real AI obey the rules: see `PHASE_REPORTS.md`, phase 6.
