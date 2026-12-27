# Components

All in `src/components/`. Live examples on `/design`.

| Component | Use |
| --- | --- |
| `Plate` | Section with title, kind of information and optional action |
| `KindTag` | Astronomy, Tradition, Your record, Health guidance |
| `Button` | `solid` for the main action, `line`, `quiet` |
| `Choice` | One of a few options. `hint` explains the ends of a scale to screen readers |
| `Switch` | On or off, with a note |
| `StateNote`, `Skeleton` | Empty, failed, offline, loading |
| `Kundli` | North or South chart. Geometry in `src/lib/kundli.ts` |
| `DayDial` | 24-hour scale with Sun, Abhijit and Rahu Kalam |
| `Body`, `MoonPhase` | Planet picture, Moon at its real phase, nodes |
| `WaterDrop` | Recorded amount against your own target. `null` is not logged |
| `Observatory` | Sky views and time controls |
| `Shell` | Navigation, notices, undo |

Screens read everything through `useApp()` in `src/lib/app.tsx`, and write only through its `put` and `remove`, which check each entry.

## Added with the new look

`Glyph` (the twelve sign marks), `Round` (wheel chart; `spread` keeps close labels apart), `MoonSign` (sky patch and facts), and inside `Today`: `Week`, `Ring`, `Planets`. `chosen` picks the four planets by a fixed rule: lords of the running periods first, then planets close to a birth planet.

## Phase 24

`DayFlow`, `CheckIn`, `Line`, `Schedule`, `Focus`, `DayFacts`, `RoutineForm` (`Day.tsx`); `TodayTasks`, `TaskRow`, `AddTask`, `useTasks` (`Tasks.tsx`); `WorkPage` (`Work.tsx`); `RateDay` (`Journal.tsx`).
