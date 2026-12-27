# Research library

Accessed 2026-12-27. IDs point to `research/sources.csv`.

## What has and has not been read

- **99 sources** are registered. The `extent_read` column says how far each was read: full page, part, search summary only, or catalogue record only.
- **1,774 library records** are listed in `research/catalogue.csv`. They came from keyword searches of the Internet Archive. They include duplicates, unrelated titles and works of poor quality. **None of them has been reviewed.**
- **Four classical books were read through, in scans, by reading agents who wrote notes on every chapter:** Phaladeepika, 1937 English edition, all 28 chapters [T26]; Brihat Jataka, 1905 English edition, chapters 1 to 28 [T27]; Saravali, 1928 Sanskrit edition, chapters 1 to 54 [T28]; Laghu Parashari, whole text, of which chapters 1, 2, 4 and 5 are used [T25]. Damaged lines are listed in the notes and were not used.
- **One was read in part:** Jataka Parijata, chapters 1, 2 and 6 to 18 of 18 [T29]. Chapters 3 to 5 (birth, infant death, length of life) were left out.
- **BPHS** was read only in the chapters named under each rule [T15].
- **Not read:** the two books of B. V. Raman, Light on Life, the Santhanam edition of BPHS and Bharatiya Jyotish of Nemichandra Shastri. They look to be in copyright. They can be read if the owner supplies a copy.
- This project must not say it is based on 1,000 books. That would need 1,000 works read and logged.

Link check on 2026-12-27: some publishers (PubMed, Nature, UCL, National Academies, CORE, GNU) refuse automated checks, so those links were not confirmed by script.

For phases 45 to 59 the chapters behind each rule were read in scans or online text: BPHS [T15], Varshaphal [T16], Prasna Marga [T17], Lilly [T18], Ptolemy [T19], Valens [T20], KP volume I [T21] and Brihat Samhita [T22]. Scan text has reading errors. Rules that are only common practice (KP house groups and yes/no rule, progressions, solar arc, solar return, slow planet transits, personal year number) are marked "not read in a text" in the app. Nadi is left out: no text with rules that can be checked was found.

## Sources by tradition

| Track | Main texts | What is known | Disagreements and gaps |
| --- | --- | --- | --- |
| Parashari | BPHS; Phaladeepika [T9]; Brihat Jataka; Saravali | BPHS is the main reference for vargas, dasha and ashtakavarga | Its date and origin are unknown, there is no critical edition, and its authenticity is disputed [T1, T2]. Editions differ in chapters |
| Jaimini | Jaimini Sutras, tr. B. Suryanarain Rao, 1949 scan [T3] | Uses movable karakas and sign dashas | How to count Chara dasha is taught in several ways. No source for the variants has been read |
| KP | Krishnamurti Padhdhati [T4] | Placidus cusps, star lord and sub lord | Copyright status and the original ayanamsa value not confirmed |
| Nadi | Deva Keralam, tr. Santhanam [T12] | Printed collections exist | Many texts are unpublished palm-leaf manuscripts. Verse counts differ. Commercial "leaf readings" cannot be verified |
| Lal Kitab | Editions of 1939 to 1952, attributed to Roop Chand Joshi [T5] | Has its own fixed-house chart and remedies | Lists of editions conflict. Must not be merged with Parashari rules |
| Western | Tetrabiblos, tr. Robbins [T6]; Valens, tr. Riley [T7]; Lilly 1659 [T8] | Tropical zodiac | Riley's draft is online, but its reuse terms are not confirmed |
| Numerology | Balliett 1908, Cheiro 1926 | "Pythagorean" and "Chaldean" letter tables are modern | No ancient source found for either table. The dates come from earlier search summaries and need a primary check |
| Panchang | Calendar Reform Committee report [T10]; Positional Astronomy Centre [A13] | The Rashtriya Panchang has been issued since Saka 1879 (1957-58) [A13] | Regional almanacs use different rules, so festival dates can differ |

## Evidence on whether astrology predicts

- Carlson (Nature, 1985) reported that astrologers matched charts to people no better than chance. Later papers criticise the analysis [E1].
- An Indian test of 200 horoscopes reported a success rate slightly below a coin toss [E3]. Accounts differ on how many astrologers took part, so the paper itself must be read before quoting numbers [E2, E3].
- People rate vague descriptions as personally accurate, known as the Barnum effect [E4]. The product must guard against this.

These readings are therefore presented as tradition, and the product tests them on the user's own days.

## Copyright

- In India, copyright on a published literary work generally lasts for the author's life plus 60 years. Anonymous works run 60 years from publication [T11].
- Old Sanskrit verses are out of copyright. Modern translations, notes and layouts may not be.
- An uploader's "public domain" label on the Internet Archive is a claim, not proof.
- **Rule:** store our own paraphrase with a reference. Store original text only after its status is confirmed in the register.

## Entry requirements for the live library

A passage may be used by the app only when it has: tradition, work, edition, translator, chapter and verse, page link, licence status, our paraphrase, who checked it, and date. The first target is 100 checked passages covering what the app actually says, before widening.

## Health and habit sources

| Topic | Finding | Use in the app |
| --- | --- | --- |
| Water | Europe: 2.0 L a day for women, 2.5 L for men, counting food, in mild weather [H3]. US: 2.7 L and 3.7 L, counting food; most healthy people can follow thirst [H4] | No universal target. The user sets one |
| Sleep | Adults 18 to 60: 7 or more hours regularly [H2] | Shown as a reference |
| Activity | At least 150 minutes of moderate activity a week [H1]. About 7,000 steps a day was linked to lower risk than 2,000 [H7] | Weekly total, not a daily pass or fail |
| Salt | Up to 5 g a day, per a report on the Indian guideline [H6] | Information only. The guideline itself could not be opened [H5] |
| Habits | Median 59 to 66 days, range 4 to 335 [H8]. One missed day did not matter much [H9] | No broken-streak shaming |
| Calorie apps | Linked with more eating disorder symptoms. Cause not shown [H10, H11] | No calorie counting by default |
| Mood logging | Mood tracking did not clearly change results in trials of apps [H12] | Offered for reflection, not as treatment |
| Wellbeing score | WHO-5 is free but carries a non-commercial licence [H13] | Optional, and only while the app is non-commercial |

## Open research gaps

See `OPEN_QUESTIONS.md`, section Research.

## Where the books disagree, and what Astra does

| Point | The books | Astra |
| --- | --- | --- |
| Gaja Kesari | Phaladeepika and Jataka Parijata count from the Moon only. BPHS 36 also allows the rising sign | Follows BPHS, and says "possible" |
| Lord of the 6th that also rules the rising sign | Phaladeepika 15 lets the rising sign win. BPHS 48 does not say so | Shown as a note with both views |
| Kemadruma | Many teachers cancel it when a planet is in an angle from the Moon. Brihat Jataka rejects that. Saravali asks for more before it counts | Shown as possible or disputed, never as a verdict |
| Retrograde planets | Phaladeepika 20 calls them strong. Saravali says so only for gentle planets | Follows Phaladeepika, and names it |
| Sub-period lord counted from the main lord | Phaladeepika calls the 6th, 8th and 12th hard; Jataka Parijata the 6th and 8th; Saravali also the 1st and 7th | Follows Phaladeepika |
| Periods | Brihat Jataka and Saravali use their own dasha system, not Vimshottari | Their period rules are not mixed in |

Read but not built, because the text leaves a needed step open: marriage periods and transits (Jataka Parijata 14, "stronger" is not defined), work from the navamsa lord of the 10th lord (the books differ on which starting point to use; the public profession test found nothing for such rules), and results early or late in a period.
