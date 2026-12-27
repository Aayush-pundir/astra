# API contracts

## As built

The app calculates on the device, so it needs only two server interfaces.

**`POST /api/ask`**, for chat on this Mac. Exists only when `ASTRA_LOCAL_AI=1`, only for this computer and only for the app's own pages.

| | |
| --- | --- |
| Request | `{ "turns": [{ "role": "user", "content": "…" }] }` |
| Response | Plain text, streamed. If it fails, a zero byte follows, then `login`, `busy` or nothing |
| Refusals | 400 wrong body, 403 other site or host, 415 not JSON |

**Database functions**, for the optional encrypted copy: `push_records`, `wipe_records`, `delete_account`. See `DATABASE_SCHEMA.md`.

## First proposal, not used

These routes assumed that the server calculates and stores readable data. Replaced by D18, D20 and D21.

JSON over HTTPS, under `/api/v1`. All routes need a signed-in user except sign-in. Input is checked on the server. The user id always comes from the session, never from the request.

| Method and path | Purpose | Request | Response |
| --- | --- | --- | --- |
| `PUT /birth-profile` | Save birth details | local_date, local_time or null, time_certainty, place, lat, lon, zone | profile, UTC instant, warnings |
| `POST /charts` | Calculate or fetch a chart | kind, moment, settings | chart with `meta` and facts |
| `GET /dashas?system=&from=&to=` | Period timeline | | periods with settings |
| `GET /days/{date}` | Day page | | panchang, transits, prediction, factors |
| `GET /sky?from=&to=&step=` | Positions for 3D | at most 2,000 samples | positions with `meta` |
| `POST /logs/batch` | Save entries, safe to retry | up to 100 entries with device ids | saved, already saved, rejected with reason |
| `GET /logs?from=&to=&kind=` | Read entries | | entries; missing days are absent, not zero |
| `PUT /journal/{date}` | Save journal | body, share_with_ai | version |
| `PUT /days/{date}/review` | Evening rating | ratings, saw_prediction_first | review |
| `POST /chat` | Ask, streamed | conversation_id, question, allowed data | text, citations, data sent |
| `GET, PATCH, DELETE /memories` | Control AI memory | | memories |
| `GET /export?format=json or csv` | Download data | | file |
| `DELETE /account` | Delete everything | typed confirmation | receipt with remaining row count, which must be 0 |

## Calculation `meta`

Returned with every calculated result:

```json
{
  "engine": "swisseph", "engineVersion": "3.x", "ephemeris": "DE441",
  "instantUtc": "2027-01-01T00:00:00Z", "frame": "geocentric apparent ecliptic of date",
  "zodiac": "sidereal", "ayanamsa": "lahiri", "node": "mean", "houses": "whole-sign",
  "tzdb": "2026a", "tradition": "parashari", "warnings": []
}
```

## Errors

```json
{ "error": { "code": "BIRTH_TIME_AMBIGUOUS", "message": "This time happened twice that night. Choose one.", "options": [] } }
```

Codes: `INVALID_INPUT` 400, `NOT_SIGNED_IN` 401, `NOT_FOUND` 404 (also used for another user's data), `BIRTH_TIME_AMBIGUOUS` and `BIRTH_TIME_UNKNOWN` 409, `HOUSES_UNDEFINED` 422, `RATE_LIMITED` 429, `AI_UNAVAILABLE` 503.
