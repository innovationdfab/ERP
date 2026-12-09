# FR19 — Scoped Challan QC link and invoice handoff repair

Baseline: DFAB-OneERP-Challan-QC-Linkage-Fix-2026-12-09.zip (FR18), 378 files. No production SQL, routes, layouts outside the targeted fields, numbering or permissions changed. No live ERP records touched.

## Scope and implementation

1. **Existing DC QC link:** The old Fetch action only staged a new form and required a separate save. Saved Delivery Challans now expose Save QC link inside the Fetch dialog, which awaits the existing atomic save before closing. Failed saves retain the selection and display the error. For an existing SO-based DC, candidate passed QC is filtered to that order; original line quantities are selected when unambiguous. The link replacement preserves the document number, existing line identities, quantities, rates, discounts, charges and adjustment. If line identity/quantity cannot be matched, direct saving fails with a review instruction rather than guessing. Draft/pending DC relinks save as a draft; approved/released corrections require approval permission and keep the status. Downstream records prevent relinking; dispatched/delivered records are not eligible for direct relink. Existing snapshot checks remain in effect.
2. **Customer:** Old saved SO-number header aliases are recognized when the primary lineage is missing. The stored Sales Order customer takes priority, the DC header and party are synchronized, and the stale Vendor header is removed when the order is verified. Conflicting or missing lineage is not silently accepted when an existing SO must be matched.
3. **Approval timeout:** Only the Challan approval RPC gets a 60-second client deadline. A definite PostgreSQL cancellation (57014) permits one retry with the identical atomic compare-and-swap payload. Network/timeouts and gateway errors have uncertain outcomes: a read-back checks every affected collection using JSON object-key-order-independent comparisons; confirmed success is returned without another write. Unconfirmed outcomes retain the existing write lock and instruct the user to reload and check status before retrying. This is not a database query performance optimization and does not change server-side timeout settings.
4. **Invoice action:** Gate matching recognizes case variants of Approved for this handoff, standard allowed states remain intact, and a unique linked invoice can be reopened without another number or create permission (view permission required). Hidden/archived linked invoices do not permit duplicate creation. The UI explains permission or published gate restrictions; a deliberately stricter published gate is not bypassed. The live gate configuration has not been inspected. For a newly created invoice, the existing numbered save and due-date/HSN handling are preserved.
5. **Mandatory dates:** Visible required markers for Challan Invoice Due Date and Sales Invoice Due Date; retained Task target date marker and Assignment shortcut. A missing Challan due date has a direct Details shortcut.

## Verification

- `npm test`: 330 passed, 0 failed (320 existing + 10 added regression tests). Used the available global TypeScript package symlink only in the working environment, not in delivered ZIPs.
- New tests exercise the actual dialog save event (including failed-save recovery), legacy SO header resolution, commercial-line preservation, atomic replacement of an old SO link, invoice gate and existing-invoice reopening, actual numbered invoice handoff using a mock RPC, and approval timeout/rollback scenarios.
- All seven changed JS/JSX production files passed TypeScript transpile syntax diagnostics.
- `npm run typecheck`: configured entry-point check passed with a temporary minimal Vite ImportMeta environment declaration. Without this shim the command reports missing `vite/client` and `ImportMeta.env`; the shim is not included in either ZIP. This is not a full-project TypeScript verification.
- `npm ci --offline` blocked by uncached yocto-queue; full lint, Vite build and browser tests unavailable (ESLint and Vite not installed). Local Node is 22; the project requires Node 24.
- 369 original files byte-for-byte unchanged; 9 original files changed (7 production, 2 tests); no original file removed. ZIP integrity verified during packaging.
- No live Supabase access: DC/26-27/00003, actual permissions/active workflow gate, server query duration, invoice release and customer payment not verified. No new SQL migration is included. This is a unit/integration-fixture tested source candidate, not a production-certified release.

## Deployment and targeted acceptance

Use Node 24. Back up your current working copy; extract the patch at repository root (contains src/, tests/ and this report), preserve .env and .git. Run `npm ci` and `npm run verify` before committing. Do not apply this patch over unreviewed independent changes. Stage the seven source files and two test files plus this report. Push only after verification passes; Vercel deploys the commit.

In staging, open existing DC/26-27/00003. Use Fetch > Outward QC, choose the passed QC for the same Sales Order. Review original quantities and confirm source replacement, click Save QC link, wait for confirmation and reopen. Verify customer, QC and SO reference, line totals, due date and assignment. If saved as draft, submit and approve. Confirm that Continue to Sales Invoice opens a new linked invoice (or existing invoice) under the configured workflow; if the live published gate requires dispatch first, use the real dispatch action when dispatch actually happens or have an administrator review the approved gate. Verify invoice due date, HSN, total and release, then post a valid customer payment. Simulate a lost approval response in staging; check that no duplicate commit is sent. Do not repeat uncertain writes until saved status is confirmed.

## Files
- src/process-fetch-ui.jsx
- src/process-fetch.js
- src/process-workspace.jsx
- src/process-store.js
- src/process-rules.js
- src/backend/cloud-store.js
- src/backend/supabase-rest.js
- tests/challan-qc-linkage.test.js
- tests/cloud-store.production.test.js
