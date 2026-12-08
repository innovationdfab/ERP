# DFAB OneERP — Strict Remaining Fixes: Engineering Report

Baseline: `DFAB-OneERP-Windows-Test-Paths-Full-Project-2026-12-08.zip` (latest available source package). Scope: the user's 11-item brief of 8 Dec 2026, 17:15 IST. No external database, Vercel project, or GitHub repository was modified.

## Changes and limits by issue

1. **Delivery Challan → Sales Invoice (source change)** — `src/process-rules.js`, `src/process-store.js`, `src/process-workspace.jsx`. Challan approval now requires an actual persisted `header['Invoice Due Date']` on or after its document date; the UI no longer displays a synthetic, unsaved date. Invoice handoff explicitly passes this saved date into `header['Due Date']` (the key validated by the existing invoice SQL trigger), and fails with an actionable message before creating the invoice if absent. The existing `Credit Days` and invoice amount calculations are preserved. A focused test constructs the given DC due date and confirms it is inherited. **Unverified:** real DC/26-27/00002 → SI creation on Supabase; the installed trigger/function revision may differ from the source.

2. **Product classification on document lines** — `src/process-fetch.js`, `src/process-store.js`, `src/process-rules.js`. The existing product master is used to populate missing HSN and UOM when fetching and before saving, and missing tax rates where not supplied; entered HSN and explicit line tax values are not overwritten. New/saved Sales Invoice lines with no HSN fail validation with their line number. Existing invoice data is not rewritten automatically. **Unverified:** live product-master row PRD-00081 and full printed invoice after saving.

3. **BOM explosion for Purchase Indents** — `src/purchase-indent-bom.js`. Preserves the existing approved-BOM RM-only expansion and manual RM-entry fallback (no BOM means no finished item copied), and now supports additive scrap percentages per BOM line or BOM form (`scrapPercent`, `scrap_pct`, `scrap`). Invalid scrap percentages fail closed. **Important:** previously posted incorrect PI/PO/GRN stock entries are not automatically altered. Correct them only by approved inventory adjustment/reversal, preserving audit history.

4. **QC → Work Order duplicate prevention** — `src/process-store.js`. Reuses a single existing upstream Work Order and atomically saves the QC reference on that original document before navigating. If multiple existing Work Orders are found, the existing guard blocks silent creation and reports their numbers. **Unverified:** live WK/26-27/00003 and WK/26-27/00004 require a data-owner decision; neither record was deleted or merged.

5. **Session restore** — `src/main.jsx`. On a transient error after one retry, keeps the saved session and stays on a recoverable splash with Retry and Use sign-in screen, rather than automatically redirecting to login. Only explicit 401/403 results clear saved session. Removed an unnecessary immediate token refresh after successful authentication; the existing 10-minute renewal timer remains. Email select-all on focus and unlocked welding hint are preserved. **Unverified:** full-day browser soak, actual Supabase latency and time-to-dashboard.

6. **QA data isolation** — `src/test-record-isolation.js`. Specifically recognized Work Order WK/26-27/00001 is hidden by default; stored reports also exclude recognized test document references and explicitly named QA parties. The existing admin-only inclusion switch and reversible metadata archive remain unchanged. No real record was deleted. **Unverified:** deployed report projections for all ~70 reports.

7. **Stale reservations** — The existing Reservations UI already shows ordered, reserved, consumed and available quantities and permits authorized rejection of saved downstream drafts (including hidden ones), with orphan-link cleanup. It is preserved. **Not completed or live verified for WK/26-27/00002**: the identity/status of its actual blockers was not available. Posted, accepted or physically issued quantities must not be arbitrarily freed; these require audited reversal. No unsafe reservation bypass was added.

8. **QC selectors** — `src/process-workspace.jsx`. All process QC inspector selections use the same active-user IDs as the working responsible-user selector; disabled employees are not offered. Inspector is checked again before approval. Inspection outcome remains a fixed select (`Pending`, `Passed`, `Rejected`), and a missing active employee list is shown inline. Existing header/inspection bindings remain synchronized. **Unverified:** every historical legacy form outside the process-workspace component.

9. **Splash time** — Reduced redundant post-login refresh; other session initialization still validates server-side identity, roles, and initial-password policy. No performance claim until real browser timing measurements. No security check was removed.

10. **Navigation tidiness** — `src/main.jsx`. Report groups and certain ambiguous group headings were disambiguated; preserved every navigation destination, working report, route and the existing searchable sidebar. A duplicate Vendor Price List transaction entry was retained after an existing transaction-map contract test showed removing it could break the transaction section registry. **Partial**; full canonical consolidation is deferred to avoid modifying verified workflows.

11. **Welding hint** — Already correctly switches to `Welding active · sign in to continue` when unlocked in the supplied baseline. No additional behavior change necessary.

## Tests and verification

- Six new source regression tests (`tests/strict-remaining-fixes.test.js`) pass, covering the invoice date/amount handoff, HSN/UOM/tax, BOM scrap, QC ancestry, QA report visibility, and session retry.
- Full local Node test runner: **267 passed, 2 test files unable to load** (`tests/invoice-email.test.js` and `tests/responsible-user-selector.test.js`) because this container lacks the TypeScript npm dependency. They were not new assertion failures; the same two files were blocked on the unmodified baseline in this environment.
- Changed `.js` modules pass `node --check`.
- npm dependency installation timed out; full Vite build, ESLint, TypeScript project check and browser tests could **not** be completed here. Project requires Node.js 24; container is Node.js 22.
- No SQL migration was added or executed, and no production records were modified. Existing Supabase RPC signatures are unchanged.

## Before deployment

1. Use a Git commit and backup of the current working version.
2. On Windows with **Node.js 24**, run `npm ci && npm run verify` and inspect `git diff` before pushing. Do not push on a failing check.
3. Staging smoke tests: approved DC/26-27/00002 invoice handoff and due-date persistence; Invoice HSN 73089090 for PRD-00081; WO → PI BOM raw materials plus scrap; QC to original WO; test and report filters; stale reservation audit for WK/26-27/00002; repeated module navigation with network interruption.
4. Confirm SQL trigger/function versions in Supabase before any database updates. This release does not need an additional SQL migration for the source-code corrections, but the existing `test-record isolation` migration must already have been applied.

**Release status:** scoped engineering candidate, **not** production-certified or end-to-end verified.
