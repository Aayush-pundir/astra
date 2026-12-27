# Test of dasha and house timing on births with a recorded time: plan

Written on 2026-12-27 and committed **before** any result was computed. Only the number of people was known.

**Question.** Do the timing methods that need a birth time (rising sign, houses, dashas) point at the right subject on the day a real event happened, more often than on other days of comparable lives?

**Data.** Births with a recorded time: Open Gauquelin Database (opengauquelin.org, CC BY-SA 4.0), about 24,500 people, mostly from civil registers. Matched to Wikidata (CC0) by exact birth date and name; only a single clear match is used. Event dates, given to the day, from Wikidata: first wedding, first public office, first award, first child’s birth. No names are kept in the project, only totals.

**Used.** A birth with a universal time (given, or local time with its offset), latitude and longitude. The event at age 18 to 80. Events on 1 January are dropped as likely fillers. Deaths and illnesses are not tested: Astra does not predict them.

**Methods (fixed).** All twelve methods of Astra exactly as they stand in the code (`rules 1`), no tuning: Vimshottari, Jupiter and Saturn together, Chara dasha, KP, annual chart, profection, zodiacal releasing, progressed Moon, solar arc, slow planet transits, solar return, personal year. Subjects: wedding is Relationship, office and award are Career, child is Family and children. Two more rows:
- *Main or sub-period, classic*: the main **or** sub-period planet rules, sits in, or is the natural sign of the house of the subject.
- *Two or more clocks together*, as the app counts them.

**Fair comparison.** Each person gets the event age, in days, of another person with the same kind of event born within five years; 1,000 shuffles. This keeps real age patterns out of the result. The p-value (two-sided) is the distance from the shuffled mean in shuffled standard deviations.

**Decision.** People are split by the last digit of their Wikidata number: 0 to 6 to look, 7 to 9 to check. A row holds only if it pointed at the event **more** often than chance, passes Benjamini-Hochberg at 5% over all rows of the first part, and is again higher with p < 0.05 in the second part. A kind of event with fewer than 200 people is reported as too small and not judged.

**Checks before the real run.** The same code on random invented event dates must find nothing, and on planted dates (one event in five moved into a time the Vimshottari method points at) must find that method.

**Limits known in advance.** Well-known Europeans and Americans, mostly born 1850 to 1950. Recorded times are often rounded to the hour or quarter hour, which can move the rising sign for some people. Wikidata has more events for famous people. An astrologer who weighs a whole chart by judgement is not tested here, only the written rules.

---

**Result (added after the run on 2026-12-27; nothing above was changed): no method held.** 53 rows were judged on 4,081 dated events. Not one passed the first part, so there was nothing left to confirm in the second.

| Event (people) | Method | At the event / by chance, first part | Kept-aside part | p, first / second |
| --- | --- | --- | --- | --- |
| Wedding (311) | Vimshottari dasha | 29.1% / 32.7% | 28.6% / 31.3% | 0.251 / 0.504 |
| Wedding (311) | Jupiter and Saturn together | 12.6% / 11.2% | 10.5% / 11.4% | 0.472 / 0.745 |
| Wedding (311) | Chara dasha | 23.8% / 23.7% | 24.8% / 24.5% | 0.989 / 0.953 |
| Wedding (311) | KP significators | 15.5% / 19.1% | 13.3% / 19.7% | 0.121 / 0.044 |
| Wedding (311) | Annual chart and Muntha | 20.4% / 27.1% | 31.4% / 25.6% | 0.026 / 0.133 |
| Wedding (311) | Yearly profection | 6.3% / 6.2% | 5.7% / 5.5% | 0.945 / 0.913 |
| Wedding (311) | Progressed Moon | 8.7% / 9.2% | 3.8% / 8.4% | 0.8 / 0.051 |
| Wedding (311) | Solar arc to the angles | 1.9% / 3.7% | 5.7% / 3.7% | 0.165 / 0.21 |
| Wedding (311) | Slow planet transits | 31.1% / 30.1% | 27.6% / 32.0% | 0.746 / 0.296 |
| Wedding (311) | Solar return | 15.5% / 14.3% | 14.3% / 13.4% | 0.578 / 0.759 |
| Wedding (311) | Personal year number | 20.9% / 21.9% | 16.2% / 18.5% | 0.704 / 0.5 |
| Wedding (311) | Main or sub-period, classic | 45.6% / 50.1% | 46.7% / 51.8% | 0.141 / 0.196 |
| Wedding (311) | Two or more clocks together | 55.8% / 60.9% | 53.3% / 57.8% | 0.114 / 0.298 |
| Public office (1,491) | Vimshottari dasha | 41.9% / 44.7% | 43.7% / 45.9% | 0.06 / 0.314 |
| Public office (1,491) | Jupiter and Saturn together | 10.0% / 11.3% | 8.3% / 11.1% | 0.198 / 0.044 |
| Public office (1,491) | Chara dasha | 22.8% / 22.5% | 21.7% / 22.7% | 0.793 / 0.618 |
| Public office (1,491) | KP significators | 16.4% / 16.7% | 15.3% / 16.1% | 0.757 / 0.63 |
| Public office (1,491) | Annual chart and Muntha | 29.2% / 29.1% | 29.8% / 29.0% | 0.943 / 0.696 |
| Public office (1,491) | Yearly profection | 9.3% / 9.3% | 8.5% / 8.5% | 0.996 / 0.961 |
| Public office (1,491) | Zodiacal releasing | 17.3% / 16.8% | 18.6% / 17.2% | 0.712 / 0.407 |
| Public office (1,491) | Progressed Moon | 7.6% / 8.5% | 10.4% / 8.4% | 0.319 / 0.123 |
| Public office (1,491) | Solar arc to the angles | 4.1% / 4.2% | 5.0% / 4.7% | 0.868 / 0.776 |
| Public office (1,491) | Slow planet transits | 31.2% / 30.3% | 27.7% / 30.5% | 0.496 / 0.19 |
| Public office (1,491) | Solar return | 13.3% / 14.7% | 17.8% / 15.1% | 0.195 / 0.084 |
| Public office (1,491) | Personal year number | 21.5% / 22.3% | 25.1% / 23.0% | 0.585 / 0.28 |
| Public office (1,491) | Main or sub-period, classic | 68.4% / 68.8% | 67.3% / 70.3% | 0.712 / 0.093 |
| Public office (1,491) | Two or more clocks together | 66.0% / 68.8% | 67.3% / 69.0% | 0.05 / 0.398 |
| Award (896) | Vimshottari dasha | 45.9% / 45.5% | 44.2% / 45.1% | 0.804 / 0.738 |
| Award (896) | Jupiter and Saturn together | 9.4% / 10.8% | 12.7% / 11.2% | 0.25 / 0.394 |
| Award (896) | Chara dasha | 20.8% / 21.7% | 24.0% / 22.1% | 0.594 / 0.46 |
| Award (896) | KP significators | 16.5% / 18.0% | 17.6% / 15.1% | 0.311 / 0.198 |
| Award (896) | Annual chart and Muntha | 28.1% / 28.7% | 28.1% / 28.3% | 0.775 / 0.949 |
| Award (896) | Yearly profection | 7.8% / 7.9% | 10.5% / 10.4% | 0.918 / 0.945 |
| Award (896) | Zodiacal releasing | 15.9% / 16.5% | 13.9% / 16.2% | 0.699 / 0.255 |
| Award (896) | Progressed Moon | 7.9% / 8.5% | 6.4% / 8.5% | 0.631 / 0.199 |
| Award (896) | Solar arc to the angles | 4.3% / 4.0% | 3.0% / 4.1% | 0.654 / 0.34 |
| Award (896) | Slow planet transits | 27.8% / 30.0% | 31.8% / 29.9% | 0.228 / 0.474 |
| Award (896) | Solar return | 14.5% / 14.1% | 13.1% / 14.5% | 0.812 / 0.504 |
| Award (896) | Personal year number | 25.6% / 22.1% | 15.7% / 21.8% | 0.028 / 0.013 |
| Award (896) | Main or sub-period, classic | 70.4% / 69.7% | 68.9% / 69.1% | 0.663 / 0.951 |
| Award (896) | Two or more clocks together | 67.6% / 68.4% | 67.8% / 67.6% | 0.646 / 0.944 |
| First child (1,383) | Vimshottari dasha | 42.9% / 43.6% | 44.3% / 45.3% | 0.642 / 0.69 |
| First child (1,383) | Jupiter and Saturn together | 11.6% / 11.0% | 13.2% / 11.0% | 0.59 / 0.15 |
| First child (1,383) | Chara dasha | 24.1% / 23.7% | 21.7% / 23.6% | 0.789 / 0.341 |
| First child (1,383) | KP significators | 17.5% / 18.2% | 15.3% / 18.4% | 0.521 / 0.063 |
| First child (1,383) | Annual chart and Muntha | 33.0% / 33.3% | 32.5% / 33.9% | 0.819 / 0.55 |
| First child (1,383) | Yearly profection | 9.2% / 9.2% | 9.2% / 9.4% | 0.983 / 0.908 |
| First child (1,383) | Progressed Moon | 6.9% / 8.2% | 8.7% / 8.3% | 0.125 / 0.773 |
| First child (1,383) | Solar arc to the angles | 4.8% / 4.7% | 5.4% / 4.4% | 0.881 / 0.304 |
| First child (1,383) | Slow planet transits | 29.0% / 30.4% | 31.4% / 30.8% | 0.343 / 0.795 |
| First child (1,383) | Solar return | 13.7% / 14.2% | 15.1% / 14.1% | 0.62 / 0.526 |
| First child (1,383) | Main or sub-period, classic | 68.2% / 68.0% | 67.7% / 69.1% | 0.901 / 0.492 |
| First child (1,383) | Two or more clocks together | 57.5% / 59.1% | 58.3% / 59.9% | 0.307 / 0.454 |

**Counts.** 24,539 births; 13,021 matched to one Wikidata person, 11,521 of them with a usable time and place and no double match. Dropped events: 1 January 91, age 92, born before 1800 and so outside the ephemeris files 53. People without a universal time: 1,505. No gaps in the download.

**Proof runs.** On 1,600 invented people with random dates nothing held. With one event in five planted in Vimshottari times, Vimshottari was found for both kinds of event; for one of them KP and the two combined rows, which share its clock, came up too.

**What this shows.** For weddings, offices, awards and a first child, Astra's written rules point at the real date no more often than at the dates of comparable lives. An effect of about 5 in 100 or more would most likely have been seen, for weddings about 9 in 100.

**What this does not show.** Smaller effects, other subjects (money, home, travel, learning, inner life), other schools' rules, people outside this group, and an astrologer's own weighing of a whole chart. Rounded birth times could hide some effect of methods that depend on the exact rising degree, least of all Vimshottari, which rests on the Moon.

**Run note.** The matching query was made simpler midway because the service was slow; the rule for a match stayed the same. The code reads the setting `RUN`; an earlier name, `MODE`, is overwritten by Vitest, which was found and changed before any real result was computed.
