# System architecture

## As built

```mermaid
flowchart LR
  subgraph Device
    S[Screens] --> E[Engine: plain code, rules by tradition]
    E --> W[Swiss Ephemeris, WebAssembly]
    E -.stated fallback.-> A[Astronomy Engine]
    S <--> B[(Records in IndexedDB)]
  end
  B <-->|private store| C[claude.ai]
  B <-->|encrypted only| D[(Supabase, not connected yet)]
  S -->|question and only the facts it needs| K[Claude, user's subscription]
```

| Part | Where |
| --- | --- |
| Engine, no AI | `src/engine/` |
| Record format, merge rules, export | `src/lib/records.ts` |
| Device storage | `src/lib/store.ts` |
| Copies: claude.ai and Supabase | `src/lib/sync.ts`, `crypto.ts`, `database/migrations/` |
| What the assistant receives, its rules, checks on its answers | `src/lib/ai.ts` |
| Honest self-test | `src/lib/evaluate.ts` |
| 3D scene | `src/lib/scene.ts` |
| Screens | `src/components/`, routes in `src/app/` |
| Single page for claude.ai | `src/claude/`, `scripts/build-claude.mjs` |

One set of screens gives three ways to run it:

| | On this Mac | Inside claude.ai | Hosted website |
| --- | --- | --- | --- |
| Chart, sky, log, journal | yes | yes | yes |
| Offline | yes | no | yes |
| Copy on other devices | no | yes, private to you | yes, after a Supabase account |
| Chat | yes, after `claude` is signed in | yes | no |

**Sync.** Every entry has its own id, so sending twice changes nothing. The newest change wins, except a locked reading, where the first stands. A deletion is stored as a marker. "Delete everything" leaves one marker that clears other devices too.

---

The rest of this page is the original proposal, kept for its reasoning and prices. Where it differs, the part above and `DECISION_LOG.md` D16 to D26 are right.

## Recommendation

| Part | Choice | Why | Main alternative |
| --- | --- | --- | --- |
| Web app | Next.js 16.5, React 19.3, TypeScript | Supported until late 2028 [X1, X2, X5]; one codebase for phone and desktop | Keep the plain HTML app: simpler, but no accounts, reminders or server |
| 3D | three.js 0.188 with React Three Fiber 9.8 | MIT; Fiber accepts React 19 up to 19.4 [X3, X4] | Plain three.js, as now |
| Database and sign-in | Supabase, Mumbai region | Postgres, per-row security and sign-in together. Mumbai is offered and cannot be changed later [X7, X8] | Self-run Postgres: more control, more upkeep |
| Astronomy | Swiss Ephemeris on the server, behind an adapter | DE441 precision [A1] | Astronomy Engine, MIT, about 1 arcminute [A8, A9] |
| Hosting | Vercel | Fits Next.js; free plan covers personal use [X9, X10] | Any Node host |
| AI | Claude Sonnet 5.6 through the server | Lower price than Opus; final choice by evaluation in Phase 6 [X12] | Opus 5.6 or Haiku 5.5 |
| Finding passages | Postgres filters and text search | The checked library will be small, and rules can be looked up exactly. Claude can cite supplied passages [X15] | Embeddings, if tests show missed passages |

## Shape

```mermaid
flowchart LR
  U[Phone or desktop browser] -->|signed-in requests| W[Next.js server]
  U <-->|offline queue| Q[(Browser storage)]
  W --> E[Ephemeris adapter]
  E --> S[Swiss Ephemeris files]
  W --> R[Rule modules, one per tradition]
  W --> D[(Postgres with row security)]
  W -->|only the fields needed| A[Claude API]
  R --> D
```

- **Calculations are plain code.** The AI never computes a position, house or dasha. It receives finished values.
- **Each tradition is its own module** with the same interface: settings in, facts and cited rules out.
- **Derived results are stored with their settings and version**, so an old reading can be reproduced.

## Swiss Ephemeris licence: a decision for the user

Every project must choose one licence before a public service starts [A1].

| | AGPL | Professional |
| --- | --- | --- |
| Cost | Free | CHF 700 for 6 years, unlimited projects [A2] |
| Condition | The whole project must be under AGPL or a compatible licence [A1]. Changed versions used over a network must offer their source [A14] | Code can stay closed |
| Suits | A personal or open project | A closed or commercial product |

**Recommendation:** use AGPL now, since this is a personal project, and buy the Professional licence only if the code must be closed. If neither suits, use Astronomy Engine and accept about 1 arcminute. This is not legal advice.

**Package risk:** the common Node package `sweph` is marked as its final release and points to a successor for version 3 [A10]. `swisseph-wasm` is AGPL [A11]. Phase 3 starts by testing the successor. The adapter keeps this replaceable.

## Monthly cost for one user

| Item | Start | If it grows |
| --- | --- | --- |
| Hosting | $0, non-commercial only [X10] | $20 [X11] |
| Database | $0; 500 MB, **no backups**, pauses after a week unused [X6] | $25, daily backups kept 7 days [X6] |
| AI, 10 questions a day | about $7 on Sonnet 5.6 | about $14 on Opus 5.6, under $1 on Haiku 5.5 |
| Ephemeris | $0 under AGPL | about CHF 10 a month over 6 years |
| **Total** | **about $7** | **about $52, plus the Professional licence if chosen** |

AI estimate: 8,000 input and 700 output tokens per question, 300 questions a month, no caching, at the listed prices [X12]. The real figure depends on use. A monthly cap will be set in code. The API has no free tier, and the smallest credit purchase is $5; Claude Max, Ultra and Team plans include some API credits [X12].

**Recommendation on backups:** start free, with an automatic weekly encrypted export, and move to the $25 plan once the journal matters.

## What happens to the working app

Grahika stays usable and tagged `baseline-grahika`. In Phase 2 it moves unchanged to `legacy/`, and the new app starts in `src/`. Its calculation code becomes a comparison in tests. An importer brings over existing logs. Nothing is removed until the new app passes the same checks.

## Images and film

The ASTRA package is 16 MB. The app will serve resized pictures for each screen size and load film only after the page is usable. Originals stay in `assets/astra/`.

## Offline and sync

Each entry gets an id on the device and waits in a queue. The server ignores an id it already has, so retries are safe. If two devices edit the same entry, the newer edit wins and the older one is kept in history. Deletions are stored as markers so another device cannot bring data back.

## Main risks

| Risk | Response |
| --- | --- |
| Free database pauses or loses data | Weekly export; upgrade trigger agreed above |
| Swiss Ephemeris 3 package is new | Test first; adapter; Astronomy Engine as fallback |
| Private text sent to the AI | Send only needed fields; journal off by default; see `SECURITY_MODEL.md` |
| 3D too heavy on phones | Lower detail levels, table fallback, test on the user's phone |
| Scope is large for one user | Each phase must be usable by itself |
