# DFAB OneERP FR34 — AI Assistant

## Baseline and scope
Reconstructed FR29 Enquiry Extraction Fix + FR30 Mail Review + FR31 Follow-up + FR31 Kabil Test Vendor + FR32 Follow-up UI. The reverted HSN import and FR33 Sarvam integration are NOT included. Only `src/main.jsx` and `src/process-workspace.jsx` are changed from that baseline; new files implement the assistant, its styles, tests, an intent-only Edge Function and private compressed conversation history. The archive omits two pre-existing plaintext credential files named `pass` (root and legacy nested folder); they are not used by the app. Rotate any credentials previously exposed in those files. No real environment secrets are included.

## Existing installation (do not reset your database)
1. Back up or commit your actual working project. Keep the existing `.env` / `.env.local`, Git metadata, and private credentials separately. Compare any local changes made after FR32 before replacing files. Extract the ZIP into a separate folder. The runnable project is `ERP-main`, where package.json is located. If updating your original folder, copy only the files listed under Scoped files below after checking your local diffs; do not overwrite other custom work.
2. In the existing Supabase project, open SQL Editor and run `ERP_AI_ASSISTANT_FR34.sql`. This is an additive, repeatable migration; do not rerun old database setup bundles. FR31/FR32 and prior migrations should already be installed. The SQL creates two private tables and four permission-checked RPCs. No existing business records are changed.
3. Use your existing environment settings (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). Install Node.js 24 (project engine requirement), then from the project root run `npm ci`, `npm run verify`, and `npm run dev`. Stop on errors; do not deploy an unverified build.
4. Sign in using the normal ERP account. Click the floating AI Assistant. Basic English navigation, counts and supported queries work without a Gemini key, using refreshed authorized ERP data. Allow microphone permissions in Chrome/Edge over localhost or HTTPS. The microphone is push-to-talk, not continuous listening. Spoken replies use the installed browser/OS voices; language availability varies.
5. Open Features > AI Assistant History to review or delete your own saved question/answer entries. Use Refresh if the page was already open when a new turn completed. History is stored as gzip-compressed UTF-8 JSON in a separate bytea column; only references and response content are retained rather than duplicating full transaction documents. This is compression, not encryption. No audio files are stored by this module. Browser speech services may process audio externally.

## Advanced natural-language / multilingual configuration
The assistant intent Edge Function does not execute SQL or read ERP transactions. It interprets the question into an allow-listed action; the existing ERP data layer retrieves authorized records. Gemini also receives the generated answer text when translation is requested. Employee questions and answer text can contain business information, so obtain organizational approval before enabling external AI. Configure a restricted Gemini key on the server (never in VITE_ variables or frontend code).

In PowerShell, from the project root, with the Supabase CLI installed and authenticated:

```powershell
supabase login
supabase link --project-ref YOUR_EXISTING_PROJECT_REF
$geminiKey = Read-Host "Enter Gemini API key" -AsSecureString
$plain = [System.Net.NetworkCredential]::new('', $geminiKey).Password
supabase secrets set "GEMINI_API_KEY=$plain"
Remove-Variable plain,geminiKey
supabase functions deploy erp-assistant-intent --no-verify-jwt
```

The function checks the Supabase bearer token and ERP.VIEW permissions internally. Optionally set `ERP_ASSISTANT_GEMINI_MODEL` to a supported Gemini model available to your account (default `gemini-2.5-flash-lite`). If the deployment domain differs from the default production domain or localhost:5173, configure `ERP_ALLOWED_ORIGINS` with the comma-separated allowed HTTPS/localhost origins, e.g. `supabase secrets set "ERP_ALLOWED_ORIGINS=https://your-erp.vercel.app,http://localhost:5173"`. Do not overwrite an existing shared origin list without checking other Edge Functions. The daily interpretation/translation limit is 100 requests per authenticated user; API usage may be chargeable under your Gemini plan. No Sarvam or telephone service is needed.

## Acceptance checks (staging before production)
- Ask `How many sales enquiries came today?` Compare to the Sales Enquiries register filtered to today (saved document dates in IST, not email-arrival timestamps). Undated records are excluded and disclosed.
- Ask `Navigate to today's enquiry page`. Check the existing date filters. Ask `Open Purchase Orders` and compare page routing.
- Ask `How many pending purchase orders?` Compare against the assistant's stated status definition (draft/new/open/pending/requested/awaiting/under review), not pending delivery quantities.
- Ask `What is pending for me today?` Compare to the user's own pending task inbox, using saved target dates.
- Test voice input and spoken response in English, then select another language and test after setting up Gemini and suitable voices. Test permission denial, unsupported query, disabled microphone and quota errors.
- Verify the history survives refresh and that Delete removes only the selected user's assistant entry. Check that another account cannot read/delete it.
- Confirm the existing Follow-up page, mail review, purchase and production transaction flows still work. Check Admin and restricted employee roles. Test the existing build and browser suites.

## Supported scope / limitations
All existing permitted navigation pages are available. Live query coverage is narrower: existing process registers, selected master lists, pending approvals/tasks and the existing record search. It supports basic counts, lists, date/status filters and available saved amounts. Totals are withheld for incomplete/known mixed-currency amounts. Specialized stock calculations, cross-module comparisons, arbitrary report calculations, detailed master-record opening and universal filters are not guaranteed. Unsupported queries report an error instead of fabricating data. The assistant is read-only for ERP business records; it cannot create/edit/approve/delete transactions, send messages or run arbitrary SQL. History is private to the organization and user. New chat clears the panel only; saved history remains until individually deleted. Historical entries contain information authorized at time of retrieval, so apply your organization's retention policy. Browser voice/language quality and live database execution require validation. This release is not certified for production until the missing full-build and live tests pass.

## Scoped files
- src/main.jsx (navigation, live read callbacks, assistant widget/history page)
- src/process-workspace.jsx (assistant-driven transaction filters)
- src/erp-assistant.jsx
- src/erp-assistant-model.js
- src/erp-assistant.css
- supabase/functions/erp-assistant-intent/index.ts
- ERP_AI_ASSISTANT_FR34.sql
- tests/erp-assistant.test.js
- FR34-AI-ASSISTANT-SETUP.md

Rollback code by restoring only the above source changes from your backup; no destructive SQL rollback is necessary. Preserve existing history unless you explicitly choose to remove it under your retention policy.
