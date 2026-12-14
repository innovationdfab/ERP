# FR59 — Continuous conversation, no history page

Install into a separate folder first; keep your current ERP and environment configuration backed up. The project root is ERP-main. Copy your existing environment configuration locally (never commit secrets). Use Node.js 24.x, then run `npm ci`.

In the existing Supabase project's SQL Editor, run `ERP_AI_ASSISTANT_FR59.sql` to retire the old history endpoints. Existing historical rows are retained; the new client does not write history. Do not rerun the old FR34/FR35 history migrations. Active conversation context is kept in memory and cleared when the assistant closes.

From the project root run:

```powershell
supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
npm run dev
```

No API key changes. Test the manual robot activation, live voice transcript, “I got a new enquiry, where do I add it?”, “Yes”, then the enquiry form. Try “No” on an offered action; try “OK bye” to close. Check the Features menu no longer contains Assistant History. Use test records when testing saves or approvals. Only assistant-owned ordinary confirmation dialogs may be answered by voice; manual and typed security dialogs retain their existing controls.

Verification: 598/598 repository tests passed. Production build, lint and typecheck were blocked in the packaging environment (missing Vite/ESLint dependencies and Vite type declarations). Live microphone, authenticated ERP actions and Supabase migration/deployment must be tested locally. Browser speech recognition timing and every possible ERP operation cannot be guaranteed. Existing ERP authorization and validation remain enforced.
