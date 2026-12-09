# FR20 — Persistent Challan QC, approval recovery and scoped usability

Baseline: `DFAB-OneERP-FR19-Challan-Invoice-Fix-2026-12-09.zip` (379 original files).

## Eight requested items

1. QC linkage: FR19 already had a direct save, but also offered a separate stage-only Fetch action. For saved editable Challans selecting Outward QC, FR20 makes Save QC link the primary persistent action, displays the required confirmation and selection guidance immediately below the source selector, and keeps the modal scrollable with a sticky footer. The save still awaits the existing atomic save before closing; an error retains the selection. If direct relinking cannot preserve original quantities/identities, a clearly labeled unsaved review path is available after the error. Existing approval, QC, lineage and permission protections remain. No actual QC status or record was fabricated.
2. Invoice action: saved Challan views read the committed document after approval and on cloud changes when not editing, busy or in Fetch. The approval and QC-save callbacks refresh the view and edit snapshot immediately, and invoice continuation rechecks the latest committed document. Approval gate strings are normalized for this handoff, preserving explicit stricter published workflow gates. Existing-invoice reopening and quantity protection remain. The live published workflow has not been inspected.
3. Approval timeout: retain the scoped 60-second RPC timeout. After an uncertain response, read the authoritative collections; if all match the intended payload, return confirmed success. If all match the original snapshot, retry once with the identical atomic compare-and-swap payload. A definite statement cancellation also permits one retry. If a first commit wins the lock during retry, reconcile the resulting conflict by reading back. Never blindly repeat unknown or changed snapshots; unresolved writes retain the existing lock and a reload instruction. In-flight click guard prevents duplicate UI actions. Reuse one transaction projection for the three Challan save validations to reduce repeated client work. The server uses organization locking and compare-and-swap in the supplied commit SQL; no live server latency or deployed SQL revision benchmark is available. No new SQL migration or server timeout change.
4. Customer: keep the verified Sales Order as the customer authority and extend exact saved SO header aliases (including punctuation). Use the same correction in the Challan register, saved view, QC save and approval. No guessing from names, and no changes to supplier documents. Missing or conflicting lineage needs review.
5. Required fields: retain date markers, add accessible required state on the employee selector, add missing responsible-user guidance, and make missing-field shortcuts open the relevant editable section for permitted draft/pending documents. Explicit optional suggestions for a target date equal to document date and invoice due date +30 days; no existing date overwritten automatically and no employee chosen without user input. The invoice suggestion updates credit days as well. Users remain responsible for verifying business terms.
6. Route cards: retain active-master dropdown and validation; Add Process with no master now explicitly describes manual entry and the need to select a master before loading saved operations. No production details invented.
7. Price lists: existing vendor/customer master paging remains; add paging to the selected price table as well. Memoize master lists across search/page changes and refresh on cloud data changes. Process price list behavior is retained. This is client-side paging; the shared ERP snapshot still hydrates the full authorized collection. No server pagination or measured performance claim.
8. Reports: generate on open using existing default parameters and source access checks. Retain Generate Report for manual refresh, including audit history. No extra initial audit call from the report-key effect. Existing filters, report definitions and export permission checks remain.

## Verification
- `npm test`: 340 passed, zero failed (330 baseline including revised retry contract + 10 additional tests). Global TypeScript was linked for local tests only.
- New tests cover automatic retry against unchanged snapshot, conflicting edits, first commit racing the retry, unavailable read-back, actual Fetch handler (persistent primary action), current saved approval/status and active workflow, legacy SO aliases, price-table paging, reports on open, required fields, and syntax checks. Existing integration fixtures cover atomic QC linkage and numbered invoice handoff.
- Changed JS/JSX files passed TypeScript transpile syntax diagnostics.
- Configured `npm run typecheck` passed with a temporary minimal `vite/client` declaration (not shipped). Without it the command reports missing Vite types. This is not a full-project type verification.
- `npm ci --offline` fails because yocto-queue is uncached. `npm run verify` stops because ESLint is unavailable; Vite build unavailable. Node 22 locally; project requires Node 24. Browser and live Supabase acceptance checks not run. No claim that actual server approval is faster or that the live chain has completed.
- 368 original files byte-identical, 11 changed (9 production files, 2 tests), 0 removed. Two new files: regression test and this report. No SQL, package manifest, route, print or admin files changed. Existing production data not touched.

## Deployment
Back up local source, use Node.js 24, extract patch at repository root, keep `.env` and `.git`. Run `npm ci` then `npm run verify`. Only commit and deploy after success. If applying over anything other than FR19, review diffs before overwriting files; full ZIP includes FR19 baseline. No additional SQL for FR20. The live previous database fixes remain necessary; do not rerun old migrations.

## Staging acceptance
- Existing SO-based DC/26-27/00003: Fetch > Outward QC, select matching passed QC, review original quantities, confirm source replacement, Save QC link. Verify persisted source/reference/customer and original commercial values after reopening; no duplicate Challan.
- Submit/approve the DC with correct assigned user and dates. Confirm approved status and Continue to Sales Invoice becomes available immediately, or a specific permission/published gate reason is shown. Do not bypass a configured dispatch gate. Confirm numbered invoice, due date, HSN and real payment workflow.
- Simulate a lost approval response in staging; verify read-back, no duplicate write, one retry only if original snapshot unchanged. If unresolved, confirm status before retrying. Measure actual database latency separately with real logs.
- Verify required markers, date suggestions, route-card message without a master, both price-list panes, and reports open with real authorized rows/default filters.

## Files changed
- src/backend/cloud-store.js
- src/main.jsx
- src/process-fetch-ui.jsx
- src/process-fetch.js
- src/process-rules.js
- src/process-store.js
- src/process-workspace.css
- src/process-workspace.jsx
- src/responsible-user-select.jsx
- tests/cloud-store.production.test.js
- tests/challan-qc-linkage.test.js
- tests/fr20-scoped-usability.test.js (new)
