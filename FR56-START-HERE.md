# FR56 — Contextual ERP workflow assistant

Baseline: FR55 Manual Assistant Controls. Test this folder separately before replacing your working ERP; preserve your existing environment configuration and any local edits not present in FR55. Use Node.js 24 and `npm ci`, then `npm run dev`.

Deploy the updated intent function from this project:

```powershell
supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
```

The existing function-level authorization remains in place. No new database migration is required. Existing assistant SQL migrations must already be installed.

- Manual robot activation, English speech, no wake word and OK bye remain unchanged.
- Natural menu and list navigation uses the actual permitted catalog and current table state.
- New enquiry statements open an authorized blank form and offer the next section; no business values are invented.
- After a verified document transition, guidance uses the actual workflow and eligibility rules. Linked workflow actions retain the existing confirmation and validation.
- Ambiguous controls and unmatched names are clarified rather than guessed; permissions remain enforced.
- Repository tests: 565 passed. Live authenticated ERP, microphone and linked-document transitions are not verified. Full production build, lint and typecheck require unavailable dependencies in the preparation environment.
