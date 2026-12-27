# Open questions

## Waiting for the user

| # | What | Why only you | What works until then |
| --- | --- | --- | --- |
| 1 | On the claude.ai page: ask one question, and log something then look for it on another device | It runs as you | The page opens. Real chat and storage there are untested |
| 2 | Sign in to the `claude` command on this Mac | It is your account | Everything except chat on the Mac |
| 3 | Supabase account, only if you want a hosted copy | It is an account in your name | Records on the device, export and import |
| 4 | Hosting account and approval, only if you want a public address | Same | The app on this Mac |
| 5 | Open Observatory on your phone and tell me if it is smooth | Needs your phone | Measured on this Mac only |

## Settled

Questions 1 and 2 (Next.js with Supabase, Swiss Ephemeris under AGPL) were approved. For the others Claude used the recommended answer: one user, free database with export, journal sharing off, name Astra, proposed colours. The AI spending limit no longer applies, since there is no API key. The journal question ended better than planned: the online copy is end-to-end encrypted.

## Research

| Gap | Why it matters | Next step |
| --- | --- | --- |
| Krishnamurti ayanamsa, exact original value | KP sub lords change at small differences | Read the KP Readers and the Swiss Ephemeris appendix |
| Chara dasha counting rules | Variants give different dates | Read two or more editions |
| Copyright of KP Readers, Santhanam translations, Riley's Valens | Decides what may be stored | Check publisher and death dates |
| Origin of the two numerology letter tables | Needed for honest labels | Find the 1908 and 1926 originals |
| Indian test of astrology, full paper | Accounts disagree on numbers | Read Current Science, 2009 |
| Indian water, salt, sugar and vegetable figures | News reports disagree on water | Read the ICMR-NIN booklet; the file was too large for the reader |
| JPL Horizons request limits | Polite use in tests | None found in the API page or manual [A5, A6]; keep requests spaced |
| Privacy policies not opened | Completes the comparison | Co-Star, TimePassages, Drik Panchang, ClickAstro app |

## Technical

| Gap | State |
| --- | --- |
| Supabase encryption at rest and backup deletion timing | Matters less now: only encrypted text is stored. Check before using it |
| 3D frame rate on the user's phone | Open, see above |
| Full Hindi interface | Not built. The chat answers in Hindi and Hinglish |
| Surface maps for rotating planets | Not used, see D25 |
| Commercial terms for the AI-generated pictures | Before any public release |
