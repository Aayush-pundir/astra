# Decision log

| # | Date | Decision | Reason | Status |
| --- | --- | --- | --- | --- |
| D1 | 2026-12-27 | Stop adding features; do Phase 0 first | User's master prompt | Accepted |
| D2 | 2026-12-27 | Keep Grahika working, tagged `baseline-grahika` | Never overwrite working functionality | Accepted |
| D3 | 2026-12-27 | No claim of predictive accuracy | Master prompt, rule 3 | Accepted |
| D4 | 2026-12-27 | Catalogue lists records, all marked not reviewed | Master prompt, rule 1 | Accepted |
| D5 | 2026-12-27 | Next.js, Supabase in Mumbai, Vercel | `SYSTEM_ARCHITECTURE.md` | Accepted by the user |
| D6 | 2026-12-27 | Swiss Ephemeris under AGPL, behind an adapter | Precision; free for an open personal project | Accepted by the user |
| D7 | 2026-12-27 | Astronomy Engine as test cross-check | Independent method, MIT | In use, chosen by Claude |
| D8 | 2026-12-27 | Sonnet 5.6 to start; evaluation decides | Cost | Replaced by D16 |
| D9 | 2026-12-27 | No embeddings at first | Small, structured library | In use, chosen by Claude |
| D10 | 2026-12-27 | No calorie counting by default | Link with eating disorder symptoms | In use, chosen by Claude |
| D11 | 2026-12-27 | Self-test rules fixed before data | Prevents hindsight | In use, chosen by Claude |
| D12 | 2026-12-27 | Web only; no Apple Health or Health Connect | They need native apps | In use, chosen by Claude |
| D13 | 2026-12-27 | Adults only, one user | Privacy law and safety | In use, chosen by Claude |
| D14 | 2026-12-27 | ASTRA package sets the visual direction; stored unchanged | Supplied by the user | Accepted |
| D15 | 2026-12-27 | One palette and one selection timeline from the conflicting specs | `DESIGN_SYSTEM.md` | In use, chosen by Claude |
| D16 | 2026-12-27 | No API key. Chat uses the user's Claude subscription: inside claude.ai, or on this Mac through the `claude` command | The user's instruction | Accepted by the user |
| D17 | 2026-12-27 | A publicly hosted copy has no chat | A subscription must not be shared through a public server | In use |
| D18 | 2026-12-27 | Swiss Ephemeris runs on the device as WebAssembly, not on a server | Works offline, birth details never leave the device, no server cost | In use |
| D19 | 2026-12-27 | If it cannot start, Astronomy Engine takes over and every page says so | Never swap silently | In use |
| D20 | 2026-12-27 | Records live on the device first, in one checked record format | Offline use, one sync rule, one export | In use. Replaces the many tables in `DATABASE_SCHEMA.md` |
| D21 | 2026-12-27 | The online copy is encrypted on the device before upload | The user asked for private and encrypted. The host cannot read it. A lost passphrase cannot be recovered | In use |
| D22 | 2026-12-27 | Conversations never leave the device they were made on, except the messages sent to Claude to answer | Least data | In use |
| D23 | 2026-12-27 | Grahika moved unchanged to `legacy/` | Its tests still run and its rules are the comparison for the new engine | In use |
| D24 | 2026-12-27 | Self-test: the reading that counts is the last one locked before the day began; a rating changed later does not count | Closes two ways to fool the test | In use |
| D25 | 2026-12-27 | Planets in 3D are flat pictures that face the viewer | The supplied art is photographs, not surface maps | In use |
| D26 | 2026-12-27 | Plain three.js, without React Three Fiber | One small scene that draws only on change; one library fewer | In use |
| D27 | 2026-12-27 | New look: starfield, rounded cards, week strip, planet cards | Direction from the user's reference picture; the user approved the offer | Accepted by the user for the Mac app. The claude.ai page changes only after a yes |
| D28 | 2026-12-27 | No percentages for the day. Three marks stand for Demanding, Mixed, Supportive | The score is our own formula, not a measured chance | In use |
| D29 | 2026-12-27 | Star places come from d3-celestial 0.7.35 (BSD-3-Clause), licence in `docs/licences` | Real positions instead of drawn dots | In use |
| D30 | 2026-12-27 | A third chart style, `round`, beside North and South | Asked for by the user | In use |
| D31 | 2026-12-27 | `areaWhy` lists the reasons behind each area. Scores did not change | A test checks that the reasons add up to the score | In use |
| D32 | 2026-12-27 | Phases are taken one at a time in the order 24, 23, 21, 22, 25, 26, with a review after each | The user's own suggested priority. It moves 24 ahead of 9 to 20 | In use. Phases 9 to 20 are not cancelled |
| D33 | 2026-12-27 | The day companion lives at the top of Today, not in a separate module | The brief asks for one place, morning to night | In use |
| D34 | 2026-12-27 | Priorities, schedule and suggestions come from fixed rules in `src/lib/day.ts`, not from the AI | Works offline, the same input gives the same plan, and each suggestion can state its true reason | In use |
| D35 | 2026-12-27 | Astra plans only inside hours the person sets, and only tasks with a length | The brief: do not assume free time | In use |
| D36 | 2026-12-27 | Nothing astrological enters the planner. The astrology on Today can be switched off, and its reading stays closed near bedtime | Practical and traditional content stay apart; no worry before sleep | In use |
| D37 | 2026-12-27 | No readings for "learning" or "energy" themes | No sourced rule exists in the app yet. Inventing one would break rule 1. Belongs to phase 9 | Open |
| D38 | 2026-12-27 | English text is the key for translation, applied where text meets the page. The person's own words are marked and never translated | No second copy of every screen; a missing line shows English, not a blank | In use |
| D39 | 2026-12-27 | The assistant can only suggest steps. The app checks each one and saves it after a press | The brief: no action without a yes | In use |
| D40 | 2026-12-27 | Chat, documents and seen items never sync. Money, goals, learning and forecasts reach the assistant only after a switch, as totals | Privacy | In use |
| D41 | 2026-12-27 | Natal rules show supports and strains side by side, with no total and no chance | Adding them would invent a number | In use |
| D42 | 2026-12-27 | Twelve timing methods stay separate; only the number of separate clocks that agree is counted | The brief: no artificial system, no double counting | In use |
| D43 | 2026-12-27 | No time is given when methods point at a subject more than half of the span | Any date would then look right | In use |
| D44 | 2026-12-27 | Locked times are saved as one batch and cannot be changed; the first copy wins in sync | No picking of only the hits | In use |
| D45 | 2026-12-27 | A method leaves the set only if that helps on early events and again on later ones | A simpler model stays unless a better one is shown | In use |
| D46 | 2026-12-27 | Wikidata is used only for totals. The plan was written before any result was seen | Honest test, no names kept | In use |
| D47 | 2026-12-27 | The phone compass turns the sky map only. It is asked for on a press, read only on that map, and never saved | Privacy, and a compass has no part in any rule used here | In use |
| D48 | 2026-12-27 | Pictures come from the second Muse kit, shrunk; one silent film on the welcome page only, never in calm mode | Speed and calm | In use |
| D49 | 2026-12-27 | All timing methods were tested on births with a recorded time, and none beat chance. The methods stay as tradition, and the app and the chat say so where dates are shown | The user asked for the remaining tests; the result is shown whatever it is | In use |
| D50 | 2026-12-27 | The public GitHub copy (Aayush-pundir/astra) is a clean copy without the history, the briefs or personal details. It is updated only when the user asks | The commit history holds an email address | In use |
| D51 | 2026-12-27 | Laghu Parashari [T25] decides what a period planet becomes for each rising sign, and how a sub-period works inside a main period. Rules version is now 2. Chapter 3 (time of death) is left out | The user asked for the classical books to be read and used. These rules change only whether a period is called helping or straining, not when it points at a subject, so the public timing test still applies. The helping and straining label itself has never been tested | In use |
| D52 | 2026-12-27 | Rules from Phaladeepika, Jataka Parijata, Brihat Jataka and Saravali were added where the condition is exact. Four rules were corrected: the Sun and the Moon are free of the fault of the 8th lord; a harsh planet in or looking at its own house helps; a blocked transit of Jupiter or Saturn is no longer called helping; a rising-sign lord that also rules the 6th is no longer counted against | The books contradict the old code there, and Astra disagreed with itself on the first | In use |
| D53 | 2026-12-27 | From the AstroSage and AstroTalk notes Astra takes clear names, subjects first and the answer first. It does not take paid minutes, wallets, remedies for sale, fear wording or ratings shown as accuracy | The user's own rules | In use |
| D54 | 2026-12-27 | Today shows the reading, the key times and the running period first; tasks are folded below. The tabs are Today, Kundli, Sky, Timing and Ask. Old addresses still open their own pages. The sample label stays and cannot be closed | The user's clarity package. Invented data must always be marked | In use |
