# Security and privacy model

## What is protected

Birth details, journal, health logs, money and career notes, chat. Loss of privacy is the main harm, followed by loss of the data.

## State of the controls

| Control | State |
| --- | --- |
| Row security, two accounts | Tested on Postgres in the test process, not on Supabase |
| End-to-end encryption: AES-GCM, key from passphrase by PBKDF2 with 600,000 rounds | Built and tested. Used only for the Supabase copy |
| Records on the device | **Not encrypted by the app.** Anyone who can open your browser profile can read them. Use the device lock and disk encryption |
| Copy inside claude.ai | Private to your account, held by Anthropic, not end-to-end encrypted |
| Exported file | Not encrypted. The app says so |
| Content policy, no framing, no referrer | Set in `next.config.ts`. Inline scripts are allowed because static Next.js pages need them |
| Local chat route | Off by default. Refuses other hosts and other sites; all of Claude's tools are off; checked with forged requests |
| Script text in the journal and in answers | Tested: shown as text |
| Planted instructions in notes | Rule written, data marked as data, no tools to misuse. **Not yet tested with the real model** |
| Known package vulnerabilities | 0 on 2026-12-27 |

## Threats and controls

| Threat | Control | Tested by |
| --- | --- | --- |
| One user reads another's rows | Row security on every exposed table; one policy per action for signed-in users; no default grants [X8] | Automated test with two accounts on every table |
| Admin key leaks to the browser | The secret key bypasses row security, so it stays on the server [X8] | Build scan for keys |
| Views or functions bypass security | `security_invoker` views; privileged functions kept out of exposed schemas [X8] | Schema check |
| Database copy is stolen | Birth details, journal and chat encrypted by the app before storage; key held by the host, not in the database | Raw row inspection |
| Script injected through text | Escaped output, strict content policy | Injection tests |
| Forged requests, guessing sign-in | Same-site cookies, origin check, rate limits | Security tests |
| Text in a journal or source tells the AI what to do | Such text is passed as data; AI has read-only tools limited to this user | Adversarial tests |
| Lost phone | Sign out all devices; offline copy cleared at sign-out | Manual test |
| Data lost | Weekly encrypted export; restore practised | Restore test |

App-level encryption does not protect against someone who controls both the server and its key. End-to-end encryption would, but would stop the AI and server-side reminders from using that data. That trade-off is question 5 in `OPEN_QUESTIONS.md`.

## What the AI receives

1. The question, chart facts needed for it, and matching passages. No name, email, exact birth date, time or place.
2. Logs only for the topic and period asked about. Journal only where the user has turned sharing on.
3. The app shows "what was sent" under each answer.
4. Anthropic says API inputs and outputs are deleted within 30 days unless law, misuse checks or agreement require otherwise [X14], and that retained data is not used for training without permission [X13].

## Consent, export, deletion

- Separate consent for storage, AI use, and reminders. Each can be withdrawn.
- Export: JSON of everything, CSV of logs.
- Deletion: typed confirmation, immediate removal, then a check that no rows remain. Backups expire on the database plan's schedule.

## Indian data-protection law

- The Digital Personal Data Protection Act 2023 does not apply to personal data processed by an individual for a personal or domestic purpose (section 3) [L1]. Personal use by the owner appears to fall there.
- **If other people are given accounts, this changes.** Consent, notice, erasure and breach duties would then need legal review. The Act also bars tracking of children, so the product stays 18+ [L1].
- Most duties in the 2025 Rules start 18 months after publication, reported as 13 May 2027 [L2, L3]. A breach must be reported to the Board without delay, with details within 72 hours [L3].
- This is a reading of the text, not legal advice.

## Secrets

Kept in environment variables, never in the repository. Separate keys for development and production. Rotation steps go in the deployment guide.

## Current app

The repository holds no birth details. The current Grahika page keeps data in the browser. The sync code exists but is not live.
