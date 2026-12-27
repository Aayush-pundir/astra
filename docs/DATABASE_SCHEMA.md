# Database schema

## As built

`database/migrations/0001_records.sql`, two tables:

| Table | Holds | Access |
| --- | --- | --- |
| `records` | keyed fingerprint of the record name, encrypted body, time of change, sequence number | Owner may read, add and delete. No direct update: `push_records` replaces a row only with a newer one |
| `audit_events` | action and time, never content | Owner may read and add. Nobody may change or remove |

Functions: `push_records` (at most 200 at once), `wipe_records`, `delete_account`. Row security is on and forced for both tables. The record kinds and their limits are in `src/lib/records.ts`, because the server cannot read the bodies to check them.

Tested on real Postgres inside the test process with stand-ins for Supabase's sign-in functions. **Not yet run on Supabase itself.**

## First proposal, not used

The typed tables below would let a server read the data. They were replaced for privacy (D20, D21).

```mermaid
erDiagram
  profiles ||--o{ birth_profiles : has
  birth_profiles ||--o{ charts : produces
  charts ||--o{ chart_facts : contains
  profiles ||--o{ log_entries : records
  profiles ||--o{ journal_entries : writes
  profiles ||--o{ habits : keeps
  habits ||--o{ log_entries : tracks
  profiles ||--o{ goals : sets
  profiles ||--o{ targets : sets
  profiles ||--o{ day_predictions : receives
  day_predictions ||--o| day_reviews : compared
  profiles ||--o{ conversations : has
  conversations ||--o{ messages : contains
  messages ||--o{ message_citations : cites
  source_works ||--o{ passages : contains
  passages ||--o{ message_citations : used_in
  passages ||--o{ rules : supports
  profiles ||--o{ memories : keeps
  profiles ||--o{ consents : gives
  profiles ||--o{ audit_events : creates
```

## Tables

| Table | Key columns | Notes |
| --- | --- | --- |
| `profiles` | id, display_name, home_zone, home_place, language | One per account |
| `birth_profiles` | local_date, local_time, time_certainty, place, lat, lon, zone, tzdb_version, utc_instant | Birth fields encrypted. `local_time` empty when unknown |
| `charts` | birth_profile_id, kind, moment, settings (json), engine, engine_version, ephemeris, input_hash | Same input and settings give the same row |
| `chart_facts` | chart_id, tradition, key, value (json) | Never holds interpretation |
| `log_entries` | id from device, kind, amount, unit, happened_at, local_day, deleted_at | No row means not logged. `amount = 0` means the user recorded zero |
| `targets` | kind, amount, unit, from_day | Set by the user; no built-in value |
| `habits` | name, schedule, archived_at | |
| `journal_entries` | local_day, body (encrypted), share_with_ai | `share_with_ai` is false by default |
| `goals` | area, title, due, status, share_with_ai | Career and money included |
| `day_predictions` | local_day, formula_version, score, areas (json), factors (json), locked_at | Cannot change after `locked_at` |
| `day_reviews` | local_day, ratings (json), saw_prediction_first | Marks days that cannot count in the test |
| `experiments` | hypothesis, outcome, method, min_days, registered_at, result (json) | Fixed before data is examined |
| `conversations`, `messages` | role, body (encrypted), model, expires_at | |
| `message_citations` | message_id, passage_id or chart_fact_id | |
| `source_works` | tradition, title, author, translator, edition, year, url, licence_status | Shared, read only |
| `passages` | work_id, chapter, verse, page_url, paraphrase, original_text, checked_by, checked_at | `original_text` only when the licence allows |
| `rules` | tradition, key, condition (json), effect, passage_id, version | |
| `memories` | text, origin_message_id, active | User can read, edit, delete |
| `consents` | purpose, granted_at, withdrawn_at, policy_version | One row per purpose |
| `audit_events` | action, object_type, at | Never holds content |

## Rules

- Unique: `log_entries(user_id, id)`; `day_predictions(user_id, local_day, formula_version)`; `journal_entries(user_id, local_day)`.
- Checks: amounts zero or more; latitude and longitude in range; units from a fixed list.
- Indexes: `(user_id, local_day)` on logs, journal, predictions and reviews.
- Deleting an account cascades through all user tables. Shared source tables are unaffected.
- Test accounts are flagged and blocked from production by a check in the deployment script.

## Records added in phase 24

All in `src/lib/records.ts`, checked on every read and write: `task`, `event` (fixed item), `plan` (one per day), `focus`, `check` (one per part of the day), `review` (one per day), `project` (work item). `prefs` gained `routine`, `sky` and `sharePlan`; older settings load with defaults, so no migration step is needed. A task that is put off keeps the days it left in `from`, so old days stay true.

An older copy of Astra ignores the new kinds and drops the new settings if it saves settings. Keep both copies on the same version.

## Records added in phases 9 to 44

Also in `src/lib/records.ts`: mark, decision, scenario, learn, study, card, career, txn, account, budget, bill, note, person, touch, doc, trip, spent, forecast (locked), verdict, life, flow, act, mail, opinion, draft, measure. Files are kept in a second store on the device, `astra-files`, and are cleared by "Delete everything".

## Records added in phases 45 to 59

`claim` (a locked time: event, dates, methods, rules version) and `horary` (a question with its moment and place) cannot be changed; the first copy wins. `model` holds methods switched off. `lesson` holds the last practice result. `life` gained `event`. Compass readings and the other person’s details in `/match` are never stored.
