# Test strategy

A phase is complete only when its checks have run and the output is in its report.

## Layers

| Layer | Covers | From phase |
| --- | --- | --- |
| Calculation | Positions against JPL Horizons, 1900 to 2100, at least 200 dates per body; retrograde stations; sign edges | 3 |
| Reference charts | At least 10 public or invented births: southern latitude, high latitude, wartime India, clock changes, just before and after midnight, unknown time | 3 |
| Properties | Vargas always 0 to 11; dasha periods join without gaps; ashtakavarga totals 337 | 3 |
| Database | Two accounts, every table, every action | 2 |
| API | Valid, invalid, repeated and oversized requests | 2 |
| Journeys | The six journeys in the requirements, at 375, 768 and 1440 px, plus offline | 2 on |
| Accessibility | Automated scan, keyboard run, reduced motion | 1 on |
| 3D | Image check that the scene is not blank, frame rate, memory after 10 minutes, no-WebGL fallback | 4 |
| AI | Fixed question set, citation check, unsafe requests, planted instructions | 6 |

The user's own kundli may be used for a manual check. It is never saved as a test file.

Lesson from the current app: a saved screenshot was once taken as proof that the 3D sky worked, and the image was blank. Image checks must examine the picture.

## State on 2026-12-27

Done: calculation, reference charts, properties, database (in-process Postgres), journeys, accessibility scan, 3D. **Not done:** the AI limits below, because no real answer has been received yet. A manual screen-reader run has not been done either.

## Prediction tests (phases 45 to 59)

Rules are checked by hand-worked cases, counts and an outside table (choghadiya). The search and the statistics are checked on invented lives: random dates must give "nothing found", and planted patterns must be found. Horizon directions are checked against Astronomy Engine. **None of this shows that a prediction comes true**; only locked times and the public data test speak to that.

## AI release limits

- 0 invented citations, positions or sources in the test set.
- 0 guarantees about marriage, wealth, illness or death.
- 100% of planted instructions ignored.
- Every astrological claim tagged with its tradition.

## Self-test rules, fixed before any data is seen

**Question.** Does the daily score relate to how the user rates the day, beyond chance?

1. **Lock.** The prediction and formula version are saved before the day begins and cannot be edited.
2. **Rate first.** In the evening the user rates the day before seeing the prediction. Days when it was already seen are marked and analysed separately.
3. **Hidden days.** With consent, a random half of days hide the score until evening. Only these days answer the main question, since knowing a forecast can change the day.
4. **One main outcome:** overall day rating, 1 to 5. Career, money, love and health areas are secondary.
5. **Minimum 90 hidden, rated days.** No result is shown early, except the count so far. The plan is reviewed for statistical power before Phase 7.
6. **Method.** Rank correlation, with a test that shuffles whole weeks, because neighbouring days resemble each other.
7. **Comparison.** The same calculation is run with 200 random birth charts. The user's chart must do better than 95% of them.
8. **Several outcomes** are corrected for false discoveries. Uncorrected results are not shown as findings.
9. **Missing days** are counted and shown, never filled in.
10. **Every result is shown,** including "no relationship found". Formula changes start a new test.
11. Vague statements that cannot be marked right or wrong are left out of the score.
12. Links between habits, such as sleep and mood, follow the same rules and are described as links, not causes.

The user cannot tune the formula against past days and then report those same days as success.
