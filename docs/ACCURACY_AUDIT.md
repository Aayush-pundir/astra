# Accuracy audit

27 December 2026, for `rules 2`. The rule list is `src/engine/registry.ts` and its checks are `tests/unit/registry.test.ts`. The engine was still being extended that day, so line numbers may move.

This audit covers whether Astra calculates correctly and quotes honestly. It does not show that astrology predicts events. On public records no timing rule did better than chance (see `ACCURACY_REPORT.md`).

## Rules, cited and uncited

A rule counts as cited only with a book, a chapter and a verse. For works without verses, a chapter or a named section is enough. A rule whose verse was not noted counts as uncited, even when its chapter is known.

| System | Cited | Uncited | Uncited, but the book is known |
| --- | --- | --- | --- |
| Parashari | 53 | 11 | 5 |
| Surya Siddhanta (nearness to the Sun) | 1 | 0 | 0 |
| Jaimini | 10 | 2 | 1 |
| KP | 0 | 4 | 3 |
| Tajika | 2 | 1 | 1 |
| Western, traditional | 5 | 3 | 2 |
| Western, modern | 0 | 5 | 0 |
| Question chart, India | 0 | 1 | 1 |
| Picking a time | 2 | 9 | 3 |
| Two charts | 1 | 5 | 0 |
| Numerology | 0 | 1 | 0 |
| Astra's own | 0 | 2 | 0 |
| **All 118** | **74** | **44** | **16** |

- 16 rules have public test numbers. None held. The other 102 are tradition only.
- "Cited" means the rule is in the text. In several cases the way Astra links it to a subject is our own. The entry says so under `practice`.
- 22 entries name a condition of the text, or of custom, that the code does not apply (`missing`).
- Of the twelve timing methods, only Vimshottari, the annual chart and yearly profection have a cited main rule.

## Citations checked again

- **Phaladeepika 26, v2 to 8 and v25:** the good houses, blocking houses and thirds match the 1937 edition. The first two are now typed into a test by hand.
- **BPHS 34 and 46:** the hard planets of all twelve rising signs, and the order and years of the periods, match the online edition and are tested the same way.
- **BPHS 36, 47, 48, 50 and 51:** the cited verses say what the code says, apart from the gaps below.
- **BPHS 66, 72 and 75:** could not be checked. These pages of the online edition answered "not found" that day. The point totals agree with the 1937 Phaladeepika (337).

## Calculation settings

| Setting | Value | Shown | Stored with a locked date |
| --- | --- | --- | --- |
| Engine | Swiss Ephemeris, own files, 1800 to 2399 | yes | yes |
| Backup engine | Astronomy Engine, with a notice on every page | yes | yes |
| Ayanamsa | Lahiri. KP always uses Krishnamurti | yes | yes |
| Houses | Whole sign. Placidus for KP, Regiomontanus for Lilly | yes | fixed in code |
| Node | Mean, true on request | in the settings | **no** |
| Year of the dasha | 365.25 days, changeable | yes | **no** |
| Rule version | `rules 2` | no | yes |

Positions are tested on 223 dates for each body against JPL Horizons: under 1 arcsecond for planets, under 2 for the Moon. The package asks for 5 arcseconds on 50 dates.

## Birth time, as built

- `/birthtime` shows shifts of 2, 5, 10, 15 and 30 minutes: rising degree, D9, D10, D60, the first dasha ruler and the shift of dasha dates.
- `/study` names what changes at 2 minutes (exact time) or 15 minutes (about right).
- With an unknown time, houses and the methods that need them stay silent. When the Moon changed sign that day, transits from the Moon stay silent too.
- A search for a better time answers "no time stands out" unless it beats 200 random sets. It never changes the recorded time.
- Not built: shifts of 1 and 60 minutes, a KP sub-lord check, and a mark on dates that move or on events near the edge of a period.

## Gaps

### High

1. **Wrong number on the birth time page.** `src/engine/predict/rectify.ts:12` compares the second main period before and after the shift. When the first ruler changes, these are different periods. Over 400 invented charts all 41 such rows were wrong by more than 400 days, for example 2,100 days shown for a shift of under a year. Compare periods with the same ruler. The test is written and marked as a known failure.
2. **Dates carry no birth-time warning.** `src/components/Astrologer.tsx` never looks at how sure the time is, so "about right" gives the same windows as "exact". The dates should be worked out again for a shifted time and marked when they move.

### Medium

3. **Twelve Ketu lines carry a verse that does not hold them.** `src/engine/tables.ts:21` and `:31`, and the chat passages in `src/lib/ai.ts:20`. Phaladeepika 26, v2 only says the nodes are like the Sun, and v24 lists results for Rahu alone. Call these lines our own.
4. **"Checked against NASA JPL" is also said with the backup engine.** `src/engine/analysis.ts:60` never asks which engine runs. The backup is good to about 1 arcminute, not half an arcsecond.
5. **A locked date does not store node type or year of the dasha.** `src/components/Astrologer.tsx:40`. Both change dates, so an old lock cannot be worked out again after the settings change.
6. **One fact counted twice.** `src/engine/predict/core.ts`, `periodReasons`: a lord of the 6th gives two reasons against (48, v4-6 and v18), and Laghu Parashari may add notes on the same lordship.
7. **A cancellation in the text is not applied.** BPHS 48, v14: a lord of the 6th, 8th or 12th joined with the lord of a trine becomes favourable. Same function.
8. **The text disagrees with itself on the 11th.** 47, v8 favours a planet there (for the Sun), while 48, v18 does not. Astra uses the first and does not say so.
9. **Transit exceptions are missing.** Phaladeepika 26, v30-32: aspects, own sign, fall and nearness to the Sun change a transit. `src/engine/vedic.ts`, `transits`.
10. **No measured strength.** Shadbala is not built. BPHS 24, v147 says strength decides how much of a result comes.
11. **Rahu and Ketu in KP** act only for their star and house, not for planets they join or the ruler of their sign. `src/engine/predict/methods.ts`, `kpBase`.

### Low

12. The rule version should rise again: period rules were added after `rules 2` was first committed (`src/engine/predict/core.ts:7`).
13. `src/engine/analysis.ts:62` says only one edition of BPHS was read. Laghu Parashari and Phaladeepika have been read since.
14. `research/sources.csv` does not record the reading of BPHS 6, 11, 26, 34, 36, 66, 72 and 75, nor of Valens 2, which the code cites.
15. Sixteen rules need only a verse, page or chapter to be cited: BPHS 6, 47, 50 and 66, Brihat Samhita 98 and 99, KP volume I, Varshaphal, Prasna Marga, Lilly, Valens 4 and Saravali 14.
16. The rising degree is compared with a second engine to 1 arcminute. The package asks for 10 arcseconds.
17. The tone of a method (helping or straining) was never tested, only whether it points at the subject.

## Repaired on the same day

- **1** The birth time page now compares periods of the same ruler. The test passes without the failure mark.
- **2** The page “Your astrologer” works the answer out again for a clock time 2 minutes (exact) or 15 minutes (about right) earlier and later, and says whether the strongest time stays or moves.
- **3, 4, 5, 13** Ketu lines are called our own wording, the backup engine gets its own accuracy line, new locks store node type and dasha year, and the source line names what was read.
- **6, 7** A lord of the 6th counts once, and BPHS 48, v14 is applied.
- **12** `rules 2` stays: no released copy of Astra has used it yet, so no locked prediction holds an older form of it.

Still open: 8 to 11, 14 to 17, and the seed gaps below.

## Seed entries Astra lacks

The seed has 69 entries and says that its own verses are uncertain, so none was copied.

| Missing | Seed ids | Worth adding |
| --- | --- | --- |
| Yogas | saraswati, lakshmi, chandra-mangala, vipareeta-raja | Saraswati and Lakshmi: both are in Phaladeepika 6 |
| Budhaditya | budhaditya | No. Mercury is always near the Sun, so it is common |
| Change of period | dasha-sandhi | Yes, as a mark near the edge of a period |
| Eighth parts of a sign | kakshya | Later. Phaladeepika 23, v16-19 |
| Six strengths | six shadbala ids | Yes, first in line, each part shown |
| Jaimini | karakamsa, argala, upapada, karaka ties | Later, each from a read text |
| KP | ruling-planets | Later. No text read |
| Tajika | year-lord, sahams | Yes. Raman's book is at hand |

Partly there: raja yoga (only the 9th with the 10th; BPHS 34, v11-13 has any angle with any trine), dhana yoga (only the 2nd with the 11th), Rahu and Ketu on the houses, Mars from the rising sign, and the Tajika aspects, of which only Ithasala is used.

## Asked for by the package, already in Astra

- Swiss Ephemeris with a named backup, never silent. Lahiri, and Krishnamurti with Placidus for KP. Mean node, with a choice.
- Points of 337 in every chart, 120 years, 249 KP parts. Newly tested: the total of each planet, 243 divisions with 6 cut by a sign, star and quarter limits, the yearly step of Muntha.
- Locked dates with a written test of the event, kept as first locked, with misses shown.
- Chance beside every window, Brier score with the base rate, a second part held back, and a correction for many comparisons.
- Methods side by side with no combined score. Methods that share a clock count once.
- Kemadruma with its cancellation, a cancelled fall, nearness to the Sun and backward motion for period planets (added the same day).
- No promise words, tradition and astronomy marked apart, and no reading of death.

The worked examples of the package agree with Astra: 6.25 years left at 15° Taurus, 1.583 years for Saturn in the Moon period, and a Brier score of 0.225. Its golden charts have no expected values, so there was nothing to compare.

## Order of repair

1. Gaps 1 and 2, before more rules are added.
2. Gaps 3, 4, 5, 12 and 13, which are small.
3. Gaps 6 to 9, then a new rule version.
4. The sixteen missing verses.
5. Shadbala, then the ruler of the year.
