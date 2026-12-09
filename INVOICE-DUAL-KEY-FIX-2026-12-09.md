# Invoice date compatibility fix — 2026-12-09

Baseline: DFAB-OneERP-Seven-Scoped-Fixes-2026-12-09.zip.

## Scope
- Chose the requested application-side alternative: mirror the canonical `header['Due Date']` into `header['Invoice Due Date']` on Sales Invoice saves. Both normal and numbered handoff commits use the same persistence boundary. The final inherited date is mirrored after the handoff has selected it. The compatibility alias is not a second editable date. An explicit cleared canonical date clears both keys; an older invoice containing only the alias can be normalized. Delivery Challan and all other modules retain their existing rules.
- No changes to database SQL, RLS, routes, print layouts, stock, numbering, product lookup, or Work Order code. The prior migration files are preserved, not reapplied by this patch.
- Product master PRD-00081: live-data action outstanding. Verify classification 73089090, then edit the HSN Code field in Products > Taxation details, save, and reopen/reselect the invoice product. No seed changes or hardcoded product codes.
- Duplicate WK/26-27/00004: live-data action outstanding. Verify it is the duplicate, that WK/26-27/00003 is the original and that no stock, QC, route or downstream records depend on the duplicate. Use existing Work Order Delete if eligible. If the app refuses deletion, preserve the record and use the existing authorized rejection/archive path after reviewing dependencies. Do not bypass the protection or delete related transactions.

## Files
- src/invoice-due-date.js
- src/process-store.js
- tests/invoice-due-date-alias.test.js (new)
- This report (new)

## Verification
- Node v22.16.0, system TypeScript made available via a temporary local symlink (not shipped).
- npm test: 286 passed, 0 failed; 4 new tests (normalization, clearing, legacy alias, shared persistence boundary and other-module preservation).
- node --check: passed for all three changed/new JS files.
- npm run lint and npm run build: blocked, ESLint/Vite not installed in environment.
- npm run typecheck: blocked by missing vite/client declarations (TS2688/TS2339).
- Full browser and live database checks, actual invoice release, product-master edit and duplicate deletion not performed. No connection to live database. This patch cannot guarantee a different unknown server validation will accept the payload.

## Install
Use the small patch at the repository root (where package.json and src/ already exist). Do not create a nested project directory. Preserve .env. With Node 24, run `npm ci` then `npm run verify`. If passing, commit only the two production files, the regression test and optional report; push main and confirm the new Vercel deployment. Then open the invoice, re-enter/save the due date and release; for direct handoff, open the approved challan and continue. Verify the saved dates, HSN, total and outstanding amount. This change requires no new SQL; if the same server error persists, inspect the deployed function/trigger and the actual failed RPC payload rather than weakening checks or rerunning historical setup SQL.
