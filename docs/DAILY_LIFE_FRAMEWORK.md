# Daily life framework (phase 24)

Built 2026-12-27. Rules: `src/lib/day.ts`. Screens: `Day.tsx`, `Tasks.tsx`, `Work.tsx`. Tests: `tests/unit/day.test.ts`, `tests/screens/day.spec.ts`.

## Rules

| Rule | How it works |
| --- | --- |
| Part of the day | From the person's wake, midday, evening and bed times. Before 4 am belongs to the night before |
| Top three | The person chooses. Suggestions rank: marked not to be put off, date passed or within 3 days, put off before, tied to a goal or work item. The reason is shown |
| Not to put off | The first task with one of the first three reasons. If none has one, nothing is named |
| Schedule | Tasks with a length go into free time inside the set hours, around fixed items, with 10-minute gaps. On a recovery day, or with energy 1 or 2, gaps are 20 minutes. What does not fit is listed |
| Usual day | Middle value of finished tasks over the last 28 days that had tasks. Silent before five such days |
| Needs a look | The unfinished goal with the nearest date and no task within 7 days |
| Habit | The one done on the fewest of the last 7 days |
| Focus | 15, 25 or 50 minutes. Counts only what the person confirms. Survives a reload |
| Check-ins | Asked once a day each. Every one can be skipped |

## Against the brief

| Brief | State |
| --- | --- |
| 24.1 A Overview | Done. Location, date, sunrise and sunset, tithi, nakshatra, dasha at the top; planets and transits below |
| 24.1 B Interpretation | Partial. Career, money, relationships and patience, each with reasons. Learning, personal growth and energy have no sourced rule yet, so they are left out |
| 24.1 C Direction | Done, from the person's own list. The learning item is typed by the person; suggested topics belong to phase 26 |
| 24.1 D Schedule | Done from typed items. No calendar is connected (phase 15) |
| 24.1 E Intention | Done |
| 24.2 Morning questions | Done, one tap or skip. Part of the page, not a conversation |
| 24.3 Working day | Done: priorities, focus sessions, breaks, notes after a task, reminders. Reminders ring only while Astra is open |
| 24.4 Professional layer | Partial. Work items, dates, steps, preparation lists, notes and decisions. Tax and accounting research needs sources (phases 22 and 26) |
| 24.5 Midday | Done |
| 24.6 Evening | Done |
| 24.7 Night | Done. No astrological reading is shown unless opened |
| 24.8 Timeline and earlier days | Done |

The assistant can use today's plan only if the person allows it in Settings, and only for questions about the plan. It cannot add or change tasks yet (phase 28).
