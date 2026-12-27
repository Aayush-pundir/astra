# Test of birth-chart rules for livelihood on public data: plan

Written on 2026-12-27, **before** any chart was computed or any result looked at. Only the number of rows, the occupation names and the time columns were looked at first. The rules and the counting below are not changed afterwards.

**Question.** With a recorded birth time, do classical chart rules about livelihood fit the real professions of people more often than chance?

**Data.** Open Gauquelin Database (opengauquelin.org, CC-BY-SA-4.0), file `ogdb-time.csv`, 24,539 births. People are used only as numbers: no names are printed or kept.

**Which rows are used.**
- Latitude, longitude, country and a time to the minute are needed. The absolute latitude must be under 66 degrees.
- Universal time is taken from `DATE-UT`. If it is empty, it is `DATE` minus `TZO`. Rows with only a local time and no offset are dropped.
- If `DATE`, `TZO` and `DATE-UT` are all there and disagree by more than 3 minutes, the row is dropped. If `DATE` and `DATE-UT` are there without an offset, the difference must be within 3 hours of the local mean time of the place, or the row is dropped.
- If only `DATE-UT` is there, it is trusted. It cannot be checked row by row, though the minutes in this group look like converted times.
- Rows without an occupation are dropped, and so are dates outside the years covered by the app's ephemeris files.

**Limits known in advance.** Well-known people, nearly all from Europe and the USA. Times came from civil records and are often rounded to the hour, which can move the ascendant by several degrees. Parents or doctors may have reported some times loosely.

**Sky.** Swiss Ephemeris through the app's own engine; Lahiri ayanamsa, whole-sign houses, navamsa from the engine.

**What the text says (own short paraphrase).** Phaladeepika 5, v1: the livelihood follows the lord of the navamsa sign that holds the lord of the 10th house, counted from the ascendant, the Moon or the Sun, whichever is strongest. Verses 2 to 8 list work for each planet. Sun: medicine, metals, serving a ruler. Mars: battle, weapons, daring. Mercury: poetry, scripts, scribes, priestly work. Jupiter: religion, scriptures, a ruler's favour. Venus: song, dance and instruments, poetry. Saturn: hard bodily labour, crafts. The verse does not give a simple way to pick the strongest, so the ascendant is used here. That choice is ours.

**Rules tested (fixed, 12).** "Livelihood planet" means the lord of the navamsa sign holding the lord of the 10th from the ascendant.

| | Group | Expected | Basis for the match |
|---|---|---|---|
| V1 | military | livelihood planet Mars | text |
| V2 | sport | livelihood planet Mars | our judgement (daring, contest) |
| V3 | writers and journalists | livelihood planet Mercury | text for writing; journalists are our extension |
| V4 | priests | livelihood planet Jupiter or Mercury | text |
| V5 | musicians and actors | livelihood planet Venus | text for music; actors are our extension |
| V6 | physicians | livelihood planet Sun | text |
| V7 | politicians | livelihood planet Sun or Jupiter | our judgement (serving or being favoured by a ruler) |
| V8 | all seven groups above together | one of the group's planets stands in the 10th sign from the ascendant | common practice, not this chapter: v1 uses planets in the 10th for the source of money |
| W1 | sport | Mars in a Gauquelin zone | Gauquelin's published claim |
| W2 | scientists and physicians | Saturn in a Gauquelin zone | same |
| W3 | actors | Jupiter in a Gauquelin zone | same |
| W4 | writers (without journalists) | Moon in a Gauquelin zone | same |

**W1 to W4 are not independent tests.** Most of these births were collected by Gauquelin himself and gave rise to the claims. If they hold here, it only shows that the known pattern is in his data.

**Gauquelin zone.** The daily path of the planet is cut into 36 parts: 18 of equal time from rising to setting, 18 from setting to rising, numbered from rising. The zone is parts 36, 1, 2, 3 (around and just after rising) and 9, 10, 11, 12 (around and just after the highest point). Rising and setting are geometric, without refraction. The planet's place at birth is used for the whole day. If a planet does not rise or set that day, it counts as not in the zone.

**Groups from the occupation codes.** A person may be in more than one group.
- military: military-personnel. Not bandmasters, not pilots.
- sport: every code for a sport or athlete, from football-player to rodeo-rider; not pilots; mountaineer, motor-sports and billiards are included.
- writers: writer, novelist, poet, fictional-writer, factual-writer. Journalists: journalist.
- priests: catholic-priest, religious-leader.
- musicians: musician, composer, singer, opera-singer, conductor, pianist, conductor-of-military-band. Actors: actor.
- physicians: physician. Politicians: politician.
- scientists: scientist, mathematician, physicist, geophysicist, astronomer, naturalist, chemist, bacteriologist, zoologist, statistician, computer-scientist.
- Everyone else (painters, executives, pilots and so on) stays in the comparison only.

**Fair comparison.** The occupations of all usable people born in the same country and the same five years (1900 to 1904 and so on) are shuffled among them, 5,000 times. The chance rate is the average after shuffling. This keeps era, country and slow planets from faking a result. The p-value is one-sided, because each rule says "more often": (1 + shuffles at least as high) / 5,001. For V8 a person counts once for each group they are in.

**Decision.** People are split by an FNV-1a hash of the row identifier, modulo 10: 0 to 6 for looking, 7 to 9 for the final check. A rule "holds" only if it passes Benjamini-Hochberg at 5% across the 12 rules in the first part, and in the second part also goes the same way with p < 0.05. Otherwise the answer is "no effect found". Reported for both parts: people, rate, chance rate, ratio and p.

**Reported apart, not part of the decision.** W1 and W4 for people without a Gauquelin number (no `GQID`), both parts together, compared with everyone from the same country and years.

**Proof of the code before the real run.** (a) With occupations shuffled once inside each country and five-year group, 20 times over, about 5% of p-values should be under 0.05 and rules should almost never hold. (b) One planted effect: in a shuffled set, 15% of military labels are moved to people of the same country and years whose livelihood planet is Mars. V1 should hold and rules not touching the military should not.

**Seen in the proof, before the real run.** The planted effect was found by V1 and by no other rule. With 120 shuffled sets (2,880 p-values) 3.7% were under 0.05 and no rule held, so the test is slightly cautious. V4 is the weakest test: many priests come from country and year groups with hardly anyone else in them, so shuffling changes little. The scatter of each chance rate is therefore reported too. The rising and setting parts agreed with the app's own horizon code in 4,000 of 4,000 random cases.

---

**Result (added after the run on 2026-12-27; nothing above was changed):**

21,159 births were used: 14,782 for looking, 6,377 for the check. Dropped: 1,614 without a place, 1,437 with a local time but no offset, 212 whose times disagree, 109 outside the ephemeris files, 8 others.

"Ratio" is the rate divided by the chance rate. After ± is its ordinary scatter under shuffling.

| Rule | People | Rate | Chance | Ratio | p | People (check) | Rate | Chance | Ratio | p | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| V1 military, Mars | 2,660 | 16.9% | 16.8% | 1.01 ± 0.04 | 0.4153 | 1,154 | 15.5% | 16.4% | 0.94 ± 0.06 | 0.8470 | no |
| V2 sport, Mars | 1,990 | 17.1% | 16.5% | 1.04 ± 0.04 | 0.1470 | 874 | 16.0% | 15.7% | 1.02 ± 0.06 | 0.4023 | no |
| V3 writers and journalists, Mercury | 1,957 | 16.9% | 16.4% | 1.03 ± 0.04 | 0.2903 | 850 | 15.4% | 15.8% | 0.97 ± 0.07 | 0.6767 | no |
| V4 priests, Jupiter or Mercury | 2 | 50.0% | 36.4% | 1.37 ± 0.92 | 0.6025 | 1 | 0.0% | 13.7% | 0.00 ± 2.51 | 1.0000 | too few people |
| V5 musicians and actors, Venus | 2,247 | 18.2% | 17.2% | 1.06 ± 0.04 | 0.0744 | 904 | 16.7% | 16.1% | 1.04 ± 0.07 | 0.2839 | no |
| V6 physicians, Sun | 2,234 | 8.0% | 8.6% | 0.93 ± 0.06 | 0.9080 | 980 | 8.0% | 7.6% | 1.04 ± 0.10 | 0.3475 | no |
| V7 politicians, Sun or Jupiter | 1,187 | 26.1% | 25.0% | 1.04 ± 0.05 | 0.1902 | 500 | 26.8% | 24.7% | 1.09 ± 0.07 | 0.1278 | no |
| V8 all seven groups, planet in the 10th | 12,277 | 9.4% | 9.4% | 1.00 ± 0.02 | 0.4625 | 5,263 | 9.1% | 9.0% | 1.01 ± 0.03 | 0.3675 | no |
| W1 sport, Mars zone | 1,990 | 24.7% | 23.3% | 1.06 ± 0.03 | 0.0222 | 874 | 24.5% | 23.1% | 1.06 ± 0.04 | 0.0896 | no |
| W2 scientists and physicians, Saturn zone | 3,050 | 24.1% | 21.6% | 1.12 ± 0.03 | 0.0002 | 1,351 | 26.0% | 21.4% | 1.21 ± 0.04 | 0.0002 | holds |
| W3 actors, Jupiter zone | 1,252 | 25.6% | 24.0% | 1.06 ± 0.04 | 0.0800 | 518 | 25.1% | 22.7% | 1.10 ± 0.07 | 0.0864 | no |
| W4 writers, Moon zone | 1,290 | 26.2% | 23.1% | 1.13 ± 0.05 | 0.0040 | 574 | 23.0% | 22.8% | 1.01 ± 0.07 | 0.4809 | no |

People without a Gauquelin number, not part of the decision:

| Rule | People | Rate | Chance | Ratio | p |
|---|---|---|---|---|---|
| W1 sport, Mars zone | 643 | 18.2% | 22.2% | 0.82 ± 0.06 | 0.9978 |
| W4 writers, Moon zone | 267 | 21.3% | 21.8% | 0.98 ± 0.11 | 0.5925 |

**What this shows.**
- **Vedic rules: no effect found.** Six livelihood rules and the pooled 10th-house rule stayed within about 9% of chance in both parts, and none came near the threshold.
- **V4 (priests) was not tested.** Almost all priests in the file have no birthplace, so only 3 were left. The reason given above under "Seen in the proof" was wrong: the group is tiny, not badly mixed.
- **W2 holds.** Saturn stood in the zone for 24.1% of scientists and physicians against 21.6% by chance, and 26.0% against 21.4% in the check: about 3 to 5 more people in every 100. This is the pattern Gauquelin published, found again in mostly his own data. It is not independent evidence, and this test cannot tell a sky effect from the way people were chosen or times were recorded.
- **W4 failed the check.** Writers and the Moon passed in the first part and vanished in the second.
- **W1 and W3** lean the claimed way but do not pass.
- **Sport without a Gauquelin number leans the other way:** Mars in the zone for 18.2% against 22.2% by chance. This was a side look and was not planned as a test of "less often", so it is only noted.

**What this does not show.** Only the ascendant was used as the starting point, not the strongest of ascendant, Moon and Sun. A full reading that weighs many factors was not tested. Effects of a few percent could be missed, more easily in the smaller groups.

**Run note.** The first attempt at the real run repeated the proof instead, because Vitest overwrites the variable `MODE`. It was renamed to `RUN`; no real result had been computed before that.
