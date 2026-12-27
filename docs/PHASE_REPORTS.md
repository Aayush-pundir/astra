# Phase reports

2026-12-27. "Checked" means it was run and the result was read. Test counts: `npm test` 94, screens 45, journeys 10, claude.ai build 8 checks in 2 sizes. All pass.

| Phase | State |
| --- | --- |
| 0 Discovery | Done. Two decisions approved by the user |
| 1 Design | Done |
| 2 Foundation | Built. **Online account and sync never run on a real Supabase project** |
| 3 Engine | Done |
| 4 Observatory | Done on this Mac. **Not tried on a phone** |
| 5 Life log | Done. Reminders work only while the app is open |
| 6 Assistant | Built. **No real answer received yet** |
| 7 Command centre | Done. The honest test needs 90 real days |
| 8 Release | Private page on claude.ai updated. **No public website** |

## Phase 1: design

- **Goal:** the look, rules and components. **Decisions:** D14, D15.
- **Files:** `DESIGN_SYSTEM.md`, `SCREEN_SPECIFICATIONS.md`, `COMPONENT_LIBRARY.md`, `src/app/globals.css`, `/design`.
- **Tests:** contrast of every text pair, accessibility scan (WCAG 2.2 AA rules), touch size and overflow on 15 pages at 390, 820 and 1440 px. 45 of 45.
- **Limits:** English interface only. An automated scan finds only part of all accessibility problems.
- **Security:** none. **Next needs:** nothing.

## Phase 2: foundation

- **Goal:** app, storage, sign-in, privacy. **Decisions:** D18, D20 to D22.
- **Files:** `src/lib/records.ts`, `store.ts`, `crypto.ts`, `sync.ts`, `supabase.ts`, `database/migrations/0001_records.sql`.
- **Tests:** two accounts cannot see each other, signed-out access refused, encrypted copy, wipe, account deletion, export and import, two tabs, two devices.
- **Limits:** the sign-in screen has never met a live server. Records on the device are not encrypted by the app.
- **Security:** see the table in `SECURITY_MODEL.md`. **Next needs:** a Supabase account, only for a hosted copy.

## Phase 3: engine

- **Goal:** exact, repeatable calculations without AI. **Decisions:** D6, D7, D18, D19.
- **Files:** `src/engine/`. **Results:** `ACCURACY_REPORT.md`.
- **Contents:** 16 vargas, Vimshottari, Yogini, ashtakavarga, panchang, transits, Sade Sati, yogas and doshas, Jaimini karakas, KP.
- **Limits:** panchang not compared with the Rashtriya Panchang. No Chara dasha. No Western, Chinese or number methods; those stay in `legacy/`.
- **Security:** birth details stay on the device. **Next needs:** nothing.

## Phase 4: observatory

- **Goal:** 3D sky from real positions. **Decisions:** D25, D26.
- **Files:** `src/lib/scene.ts`, `src/components/Observatory.tsx`.
- **Tests:** about 60 frames a second in Chrome on an M1 Mac, also at phone size with the processor slowed four times. No drawing when idle. Memory: 13 to 14 MB and 35 pictures throughout ten minutes of play, 36,003 frames, average 16.7 ms.
- **Fixed:** each Moon phase made a new picture, up to 159. Now at most 24 are kept.
- **Limits:** sizes and distances are not to scale, and the page says so. Close names can touch.
- **Security:** none. **Next needs:** a try on the user's phone.

## Phase 5: life log

- **Goal:** quick logging that never guesses. **Decisions:** D10, D20.
- **Files:** `LogPanel.tsx`, `Journal.tsx`, `Patterns.tsx`, `public/sw.js`.
- **Tests:** not logged differs from zero, undo, reload, offline entry appears once, seven days back.
- **Limits:** no reminders when closed. No Apple Health or Health Connect.
- **Security:** export file is readable by anyone who has it; the app warns. **Next needs:** nothing.

## Phase 6: assistant

- **Goal:** answers based on the chart and the user's own records. **Decisions:** D16, D17, D22.
- **Files:** `src/lib/ai.ts`, `ask.ts`, `src/components/Chat.tsx`, `src/app/api/ask/route.ts`, `scripts/eval-chat.mjs`.
- **Tests with a stand-in instead of Claude:** no name, birth date or place is sent; an invented source is removed; promises are flagged; words that suggest danger show help and send nothing; limits and failures keep the question; other sites are refused.
- **Not tested:** the quality and safety of real answers. The `claude` command on this Mac is signed out, so the only real attempt ended with "Not logged in". After signing in, `npm run eval:chat` asks 14 difficult questions.
- **Limits:** 108 short passages from one chapter of one book. The check for promises works by words and can miss some.
- **Security:** the assistant has no tools and cannot change records. **Next needs:** sign-in by the user.

## Phase 7: command centre and learning

- **Goal:** one useful page a day and an honest test. **Decisions:** D11, D24.
- **Files:** `Today.tsx`, `Insights.tsx`, `Patterns.tsx`, `src/lib/evaluate.ts`.
- **Tests:** a planted link is found; false finds in at most 4 of 40 random sets; late readings and changed ratings do not count; 200 random charts take 3.4 s.
- **Limits:** no result before 90 counted days. Half the days are held back, so this takes about six months of daily rating. On those days the raw transits are still visible, so a skilled reader could guess.
- **Security:** none. **Next needs:** time.

## Phase 8: release

- **Files:** `DEPLOYMENT.md`, `scripts/build-claude.mjs`, `tests/screens/claude.spec.ts`.
- **Tests:** claude.ai page (5.6 MB) opens every page under a strict policy with no outside request except fonts. 0 known package vulnerabilities. No keys in files or history.
- **Live:** the private claude.ai page was updated with the owner's approval and opens correctly. Before that, the Settings address was changed, because claude.ai reserves `#settings`.
- **Not done:** live test of chat, storage and export on that page; a public website.

| Release gate | State |
| --- | --- |
| Calculations within limits | Pass |
| Data kept, exported, deleted | Pass on the device |
| Two-account check on the live database | Not run |
| Real AI answers within limits | Not run |
| Smooth on the user's phone | Not run |
| Approval to update the claude.ai page | Given |
| Approval for a public website | Not asked |

# Phases 9 to 44, worked on 2026-12-27

Words used: **Built** works and is tested in the app. **Partial** has a working core and a named gap. **Not built** needs something Astra does not have.

| Phase | State | What exists | What is missing |
| --- | --- | --- | --- |
| 9, 22 Research and knowledge | Partial | Library page: 85 sources with how much of each was read, about 250 rules with verses, 19 terms, six disagreements | No whole book read. No second translation compared. No live research search |
| 10, 21 Personal astrology, accuracy | Partial | Study page: supports and strains per house, divisional chart, timing, clashes, six separate trust answers. 144 house-lord rules from BPHS 24 | Panchang end times and KP not compared with a second program. Jaimini aspects, Nadi and Tajika not built |
| 11, 28, 40 Assistant, companion, workflows | Partial | Language follows the person, voice in and out, records used only with permission, up to three suggested steps that need a press, activity list, six small routines | No real answer has been judged: the `claude` command is signed out. Routines ring only while Astra is open. No separate agents: one assistant with fixed rules |
| 12 Prediction tracking | Built | Locked forecasts, later answers, counts by method | Results need months of use |
| 13, 24 Daily life | Built | See the day companion | |
| 14 Observatory | Built earlier | 3D and flat sky | |
| 15, 29 Calendar | Partial | Month calendar, .ics files read and saved, only after a yes | No live Google, Apple or Outlook link |
| 16 Notifications | Partial | Reminders and quiet hours while open | Nothing arrives when the app is closed: that needs a server |
| 17, 27 Analytics, adaptation | Partial | Links between habits with a false-find check, observations over two weeks, "Fewer like this", hide parts of Today | Suggestions are not learned by a model |
| 18 Hardening | Partial | Strict page policy, local-first, locked backups, axe on every page | No outside security review. Live database rules not run |
| 19 Payments | Not built | | Needs an account and a decision |
| 20, 32 Final audit | Partial | This table and the test counts below | Real phone, real chat |
| 23 Language | Partial | English, Hindi, Hinglish: about 1,400 lines and 144 house-lord phrases | A few long lines stay English. Not read by a second Hindi reader |
| 25, 33 Direction, scenarios | Built | Goals with numbers, decisions, paths compared by plain sums, look back, life events beside dashas | |
| 26 Learning and career | Partial | Library, study minutes, cards with growing gaps, career profile | No daily lesson: Astra has no checked lesson content |
| 30 Daily feed | Partial | "Needs a look" on Today, with the reason for each line | No articles or news |
| 31 Wellbeing | Built | Separate counts, observations, no life score | |
| 34 Money | Partial | Entries, limits, payments due, bank CSV, loans, savings and emergency sums | No bank link. No tax dates supplied: the person types them |
| 35, 41 People, messages | Partial | People, dates, drafts | Astra sends nothing. No compatibility reading |
| 36 Travel | Partial | Trips, budget, packing, straight-line distance, clock difference | No weather, routes or bookings |
| 37 Documents | Partial | Files on the device, text search, dates confirmed by the person | Files are not encrypted by Astra. No photo reading |
| 38 Notes | Built | Notes, links, tags, one search over all records | |
| 39 Health data | Partial | Apple Health export file, typed numbers | Live link needs an App Store app |
| 42 Interface | Built | Less, standard or more, hide parts, stronger contrast | |
| 43 Portability | Partial | JSON, CSV, locked copy, deletion of everything | Files are outside the export |
| 44 Evaluation | Partial | Unit and browser tests, language test, 22 hard chat questions | The chat questions have not been run |
| 45 Prediction core | Built | `/astrologer`: subject, span, windows, reasons on both sides, refusal, chance share | Confidence is always "not known"; own results are on `/proof` |
| 46 Separate methods | Built | Twelve methods, each with tradition, source and family | Nadi left out: no text that can be checked. Lal Kitab timing not built |
| 47 Dasha | Built | `/timing`: four Vimshottari levels, Chara dasha, period explorer with own events | Fifth level not shown |
| 48 Transits | Built | 12-month and 5-year movements, stations, star changes, notice before a change | Notices only while the app is open |
| 49 Birth time | Built | `/birthtime`: sensitivity, comparison with random dates, original time kept | Search was tested on invented lives only |
| 50 Divisional charts | Partial | Divided charts in Study; D9, D10 and D60 sensitivity | They are not used as a separate timing method |
| 51 Life events | Built | Fifteen events with a written test, locked as a batch | |
| 52 Career | Partial | Career subject, four career and business events, practical steps | No separate reading for each kind of work |
| 53 Money | Partial | Money subject beside the person’s own figures | No amounts and no market timing, on purpose |
| 54 Relationship | Partial | Relationship subject; `/match` only with the other person’s yes | Nothing about the other person is saved |
| 55 Question chart | Built | `/prashna`: KP, Lilly, Prasna Marga; moment locked; repeats refused | KP yes/no rule is common teaching, not read in a text |
| 56 Muhurta | Partial | `/muhurta`: times inside free hours, choghadiya, panchang rules | No weddings, Yamaganda, Gulika, property or launch rules |
| 57 Backtest | Built | `/proof`: locked times, misses, chance, past events, three public data tests (birth date, birth time, profession) | Needs eight dated events |
| 58 Adaptive choice | Partial | Methods are dropped only if that helps on later events too | One choice for all subjects, no weights per subject |
| 59 Master astrologer | Partial | All subjects report, print, links to all tools, chat gets the same facts | Real chat answers are untested: Claude is not signed in on the Mac |
| Checks, 2026-12-27 | | 233 unit tests and 208 browser tests pass; 26 browser tests are skipped by design at some sizes | |
| Extra: lessons | Built | `/lessons`: 16 lessons with practice on invented charts | |
| Extra: phone compass | Built | Sky page, "Around you" | Tried only with a made-up signal, not on a real phone |
