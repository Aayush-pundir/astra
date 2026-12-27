# Development roadmap

State of each phase: `PHASE_REPORTS.md`. This page is the original plan.

Each phase ends with a report and a review. Dates are not given, because each phase depends on review and on accounts only the user can create.

| Phase | Delivers | Needs first | Done when |
| --- | --- | --- | --- |
| 0 Discovery | These documents | none | User approves the architecture and answers the blocking questions |
| 1 Design | Design system, screen specifications, working components, built from the ASTRA package | Phase 0 review; colour choice | Components checked at three sizes, contrast measured |
| 2 Foundation | App shell, sign-in, database, birth profile, export, deletion | Supabase account; licence choice | Two-account security tests pass; export and deletion verified |
| 3 Engine | Charts, vargas, dashas, panchang, transits | Phase 2 | Tolerances in `ASTROLOGY_METHODS.md` met |
| 4 Observatory | 3D sky | Phase 3 | Frame rate and memory measured, including on the user's phone |
| 5 Life log | Tracking, offline sync, reminders, summaries | Phase 4 | Offline entry appears exactly once; missing differs from zero |
| 6 Assistant | Grounded chat, checked passages, memory controls | Phase 5; AI API key; 100 checked passages | AI release limits met |
| 7 Command centre | Morning, day and evening flow; self-test | Phase 6 | Test rules enforced by code |
| 8 Release | Audit and deployment | Phase 7; approved target | All release checks pass, live address verified |

## Order of value

After Phase 3 the app can replace the current kundli and daily guide. After Phase 5 it can replace the journal. The current Grahika app stays available until then.

## Research that continues alongside

Passage checking (needed for Phase 6), KP and Jaimini source choices (Phase 3), health guideline check (Phase 5).

## Phases 9 to 32

The briefs are not part of this public copy. Order: 24, 23, 21, 22, 25, 26, then the rest. One phase at a time, each with tests and a review. Overlaps to merge rather than build twice: 9 with 22, 10 with 21, 11 with 28, 13 with 24 and 31, 15 with 29, 17 with 25 and 27.

## Phases 33 to 44

After phase 26, the user's priority is 33, 34, 37, 38 and 40.

| Phase | Builds on | Needs from the user first |
| --- | --- | --- |
| 33 Scenarios | 25 goals | Nothing |
| 34 Money | 26 | Nothing for typed entries. Bank connections need a provider account |
| 35 Relationships | 24, 29 | Nothing |
| 36 Location, travel | 29 | Location permission; a weather and places service |
| 37 Documents | 22 | A choice of where files are kept |
| 38 Second brain | 22, 30 | Nothing |
| 39 Health data | 13, 31 | A native phone app: a web page cannot read Apple Health or Health Connect (D12) |
| 40 Agent, workflows | 28 | Connected accounts for outside actions; work while the app is closed needs hosting |
| 41 Communication | 24 work items | Nothing for drafts |
| 42 Adaptive interface | 23, 32 | Nothing |
| 43 Portability | Export and import exist already | Nothing |
| 44 Evaluation lab | Existing tests, `eval:chat` | Claude sign-in on the Mac |
