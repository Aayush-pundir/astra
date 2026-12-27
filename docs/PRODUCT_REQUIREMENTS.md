# Product requirements

## Purpose

A private daily companion that shows the user's sky and kundli correctly, explains what tradition says about it, records real life, and honestly tests one against the other.

## Principles

1. Label everything as one of four kinds: **astronomy**, **tradition**, **your records**, **health guidance**.
2. Never promise outcomes or predictive accuracy.
3. Health advice never depends on the chart.
4. Missing is not zero.
5. The user owns the data: see, correct, export, delete.

## People

| Persona | Needs | Risk to design for |
| --- | --- | --- |
| Daily believer (first user) | One clear morning page, quick logging, honest reasons | Leaning on the app for major decisions |
| Student of jyotish | Settings, vargas, sources | Silent mixing of systems |
| Curious sceptic | Results of the self-test | Overclaiming |

First release: **one adult user, invitation only, 18+**.

## Main journeys

1. **Start:** consent, birth date, time, place, how sure the time is, preview of the UTC conversion, chart.
2. **Morning (under 2 minutes):** today's sky, three things that matter, what to do and avoid with reasons, one intention.
3. **Daytime (under 10 seconds per entry):** water, meal, mood, one tap, works offline.
4. **Evening (under 3 minutes):** rate the day before seeing the prediction, then compare.
5. **Ask:** question, answer with its basis, sources and limits.
6. **Leave:** export everything, delete everything, get confirmation.

## Functional requirements

| ID | Requirement | Acceptance | Phase |
| --- | --- | --- | --- |
| F1 | Birth profile with time certainty | Unknown time hides lagna and houses | 2 |
| F2 | Natal chart and 16 vargas | Passes reference charts in `TEST_STRATEGY.md` | 3 |
| F3 | Dasha timelines | Any date shows its period and settings | 3 |
| F4 | Live transits on the kundli, with reason and effect | Each item names rule and source | 3 |
| F5 | Panchang for the user's place | Matches the reference almanac within tolerance | 3 |
| F6 | 3D sky with time control and fallback | Shows time, frame and source; works without WebGL as a table | 4 |
| F7 | Do and avoid for the day | Every line opens its factors | 3, 7 |
| F8 | Logs: water, food, sleep, exercise, mood, energy, stress, focus, habits, plus journal | "Not logged" differs from 0; user sets own targets in ml | 5 |
| F9 | Offline logging and sync | An entry made offline appears once after reconnecting | 5 |
| F10 | Reminders | Off until allowed; quiet hours respected | 5 |
| F11 | Goals and money or career notes | Can be left out of AI questions | 5 |
| F12 | Chat grounded in chart and sources | Every astrological claim cites a passage, or says it has none | 6 |
| F13 | AI memory the user can read, fix and delete | Deleted memory never reappears | 6 |
| F14 | Self-test report | Follows the rules fixed in advance | 7 |
| F15 | Export to JSON and CSV; full deletion | Export opens; deletion is verified by query | 2 |

## Non-functional requirements

- **Accessibility:** WCAG 2.2 AA. Touch targets at least 24 by 24 px [X21]; 44 px for logging buttons. Full keyboard use. Reduced motion respected.
- **Speed targets (ours):** main content in 2.5 s on a mid-range phone; logging tap answered in 100 ms; 3D at 30 frames a second or better on a phone, 60 on desktop.
- **Reliability:** logging and today's page work offline. A failed AI call never loses the question.
- **Language:** English first, with Hindi names. Full Hindi is an open question.

## Permissions

| Permission | When | If refused |
| --- | --- | --- |
| Notifications | After the user turns on a reminder | In-app reminders |
| Location | Only for "use my place" | Type a city |
| Microphone | Later, for voice entry | Typing |
| Health data | Not in the web release | Manual entry |

**Phone reminders** on iPhone need the app added to the Home Screen and a tap to allow [X16].
**Apple Health and Health Connect:** Health Connect is available on Android only [X18], and Apple Health needs a native app according to a developer source [X19]. Google Fit is due to end by the end of 2026 [X17]. So health sync is not possible in the web version, and would be a separate native app decision.

## Data kept

| Data | Kept | On account deletion |
| --- | --- | --- |
| Birth profile, logs, journal, goals | Until the user deletes | Removed from the live database at once; from backups when they expire |
| Chat | 90 days by default, user can change | Removed |
| Derived charts | Until settings change | Removed |
| Security log, without content | 1 year | Kept with the user id removed |

## Safety

- No diagnosis, medicine changes, or predictions of death, illness, marriage or wealth.
- Words suggesting self-harm or danger lead to support options, not a reading.
- No investment instructions from a chart.
- No calorie counting by default, because such apps are linked with eating disorder symptoms [H10, H11].

## Not in the first release

Paid astrologers, social features, kundli matching, native apps, payments, other users.
