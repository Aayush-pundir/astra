# Putting it online

The claude.ai page was updated on 2026-12-27 with the owner's approval (version `1798347063-4345`). It is private to the owner. The website has not been deployed.

## Inside claude.ai (has chat and sync, nothing to pay)

1. `npm run build:claude` makes `dist/claude/index.html`.
2. Ask Claude to update the existing page. It first declares what the page may use: Claude answers, private storage, your user id, saving files.
3. Open it, allow Claude when asked, and add your birth details.

## As a website (no chat)

1. Make a Supabase project in Mumbai. Run `database/migrations/0001_records.sql`.
2. In its sign-in settings use email codes, and put the code in the email template.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` at the host. Never set `ASTRA_LOCAL_AI` there. The secret key is not needed anywhere.
4. Deploy, then run the two-account check, offline use, export and deletion on the real address.
5. Before others may join: check the picture licences, offer the source code as AGPL requires, and get advice on Indian data law.

To go back: redeploy the earlier version. Records stay on the device either way.
