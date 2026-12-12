# FR53 — Context-aware ERP Assistant

Based on FR52. The existing English native recognizer is retained; it requests three candidate transcripts and may choose a unique exact menu alternative for pure navigation only. Original corrected transcripts are retained in private history. No automatic modification of business values. Voice capture still pauses during playback and command execution to avoid self-triggered actions; live recognition is not guaranteed.

Menu paths come from the permission-filtered ERP menu. Group instructions expand the sidebar; submenu instructions select the actual accessible destination. Features > Enquiry Mail uses the existing read-only Zoho function, not saved Sales Enquiry records. Existence checks stop at a matching mail; count checks scan up to 10 pages and label incomplete results. Dates are IST. A bare follow-up “navigate” uses the most recently resolved destination. No new SQL or Edge Function changes. The existing ERP action permissions and validation remain in place.

Extract into a separate folder, copy the existing environment configuration to ERP-main, and run `npm ci` and `npm run dev` on the supported Node version (24). Existing FR52 Edge Functions must be deployed, including erp-enquiry-mail for mailbox checks. Do not run new SQL for this release.

Verification: 544/544 repository tests passed using Node 22 with the available TypeScript dependency. Build/lint unavailable (missing Vite/ESLint); typecheck blocked by missing Vite type declarations. Live browser microphone, mailbox, and authenticated transactions not tested. No claim of unrestricted control.
