# Project status

Updated 2026-12-27. Details and evidence: [PHASE_REPORTS](PHASE_REPORTS.md). Accuracy: [ACCURACY_REPORT](ACCURACY_REPORT.md). What waits for the user: [OPEN_QUESTIONS](OPEN_QUESTIONS.md).

The app works on this Mac: kundli, daily reading, 3D sky, timeline, log, journal, patterns, export and deletion. Chat is built but has not yet given a real answer. Since 2026-12-27 it also runs as a private page on claude.ai, which replaced the older Grahika page. No public website exists.

## Now

- Phases 9 to 44 were worked through in one run on 2026-12-27, as the user asked. Several are partial, because they need an account, a payment, a native app or an outside service. The table in [PHASE_REPORTS](PHASE_REPORTS.md) says which part is which.
- Phases 45 to 59 were built on 2026-12-27: `/astrologer`, `/timing`, `/birthtime`, `/prashna`, `/muhurta`, `/match`, `/proof`, `/lessons`, and a compass view on Sky. The private claude.ai page was updated to this version the same day, with the user’s yes (commit `2039da0`).
- The private claude.ai page was updated to the phase 44 version on 2026-12-27, with the user’s yes (commit `6232cd4`).

## Known issues

- Chat on this Mac needs the `claude` command to be signed in.
- Names of close planets can touch in the 3D sky.
- Reminders appear only while the app is open.
- Some long lines, book titles and verse numbers stay in English in the Hindi and Hinglish views.
- Files kept in Documents are protected by the device login only, and are not inside any export.
- `legacy/` keeps its old small errors on purpose (Uranus about 10 arcminutes, water target of 8 glasses).
