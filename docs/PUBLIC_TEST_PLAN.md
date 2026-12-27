# Test of timing rules on public data: plan

Written on 2026-12-27, **before** any result was looked at. The rules and the counting below are not changed afterwards.

**Question.** Do timing rules that need only a birth date mark the real dates of marriages, or of taking a public office, more often than chance?

**Data.** Wikidata (public domain, CC0): people born 1900 to 1990 with a birth date and an event date both given to the day. People are used only as numbers: no names are kept. Dates on 1 January, and events at an age under 18 or over 80, are dropped as likely fillers. One event per person, the first.

**Limits known in advance.** Famous people only. Birth times are missing, so ascendant, houses and dashas cannot be tested. The Moon is taken at 12:00 UT, and people whose Moon changes sign within 12 hours either side are left out of Moon-based rules.

**Rules tested (fixed).**
1. Phaladeepika 26: Jupiter in house 2, 5, 7, 9 or 11 from the birth Moon.
2. Phaladeepika 26: Saturn in house 3, 6 or 11 from the birth Moon.
3. Sade Sati: Saturn in house 12, 1 or 2 from the birth Moon. Tradition expects fewer happy events.
4. Jupiter in house 7 from the birth Moon, or looking at that house (from 1, 3 or 11). Marriage only.
5. Western transit: Jupiter within 3 degrees of a conjunction, sextile or trine to birth Venus (marriage) or birth Sun (office).
6. Western transit: Saturn within 3 degrees of a conjunction, square or opposition to birth Venus (marriage) or birth Sun (office).
7. Numerology: personal year 2 or 6 (marriage), 1 or 8 (office).

**Fair comparison.** Each person is paired with the same event age, in days, of other people born within five years, 200 shuffles. This keeps real age patterns and slow planet cycles out of the result. Reported: how often the rule was true at the event, how often after shuffling, the ratio, and a p-value.

**Decision.** People are split by the last digit of their identifier: 0 to 6 for looking, 7 to 9 kept for the final check. A rule “holds” only if it passes Benjamini-Hochberg at 5% in the first part and has the same direction with p < 0.05 in the second. Otherwise the answer is “no effect found”.

---

**Result (added after the run on 2026-12-27; nothing above was changed):** no rule held. See [ACCURACY_REPORT](ACCURACY_REPORT.md). There were no gaps in the download. Added cleaning: people with two different birth dates were left out.
