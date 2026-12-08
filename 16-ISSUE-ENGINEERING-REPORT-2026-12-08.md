# DFAB OneERP — 16-issue engineering report (8 December 2026)

## Baseline and release status

**This is an engineering candidate, NOT a verified production release.** The source was copied from the user-supplied ERP-main.zip. Existing working flows were retained where possible; no production data, Supabase functions, accounts or records were modified. A live end-to-end manufacturing transaction chain was not run. Do not apply new SQL to production without staging review and backups.

Automated suite: 219 tests; **204 passed, 15 failed**, exactly the baseline result from the unmodified ZIP. The original failing cases relate to existing admin-login contracts and invoice email test import, among others. JavaScript module syntax checks succeeded. Project expects Node 24; environment has Node 22. Dependency installation incomplete (`npm ci --offline` cache miss; online install failed), so Vite build, ESLint, full TS typecheck, SQL integration and Playwright suites could not be successfully performed. No claim of browser or cloud verification.

## Scope against the 16-item brief

| # | Issue | Source status | Live acceptance |
|---|---|---|---|
| 1 | Login spinner | Login submission flag and session initialization handling improved in prior scoped updates; auth checks remain mandatory | **Not verified** against real sign-in |
| 2 | Print | Added authenticated `/print/:docType/:id` A4 view for the eight requested document categories; existing print fallback kept for other types | **Not verified** in browser or against exact sample records |
| 3 | Global search | Authenticated local records search with deep links, server RPC search migration and debounce | **Pending SQL deployment**, no 500 ms SLA verified |
| 4 | CSV export | CSV escaping, BOM, row count, dated filenames and visible toast for existing shared exports; register export includes selected filters | **Not browser-tested** |
| 5 | Route-card masters | Existing Masters editor retained, master operation checks enhanced, two labeled seed examples added without silently inserting live data | **Partial**; end-to-end QC route card not tested; example seeds need explicit import |
| 6 | Production output release | Draft release control and clearer validation included; existing source tracking retained | **Not verified** with released Work Order |
| 7 | Invoice from Sales Order | Existing downstream workflow preserved; insufficient quantity reason improved. Direct released-SO invoicing / dispatch reconciliation is **not completed** | **Open** |
| 8 | Numbering | Additive SQL introduces `erp_commit_process_numbered` to allocate and write in one database transaction; new process inserts call the RPC | **Pending SQL deployment and concurrency tests**. Legacy docs untouched |
| 9 | Party masters | New process forms use master-backed customer/vendor selection and pre-save check (with Prospect fallback to Customer masters) | **Partial**; no server-side master FK constraint or master-creation link verified |
| 10 | Status chips | Process register chip values drawn from real document statuses, including RELEASED | **Partial** for other register types |
| 11 | Dashboard | Process counters aligned to shared process-document projection and descriptions | **Not compared** against live registers |
| 12 | Admin navigation | Administrative deep links and initial-tab mapping added while keeping existing component | **Not browser-tested** |
| 13 | Collapsed navigation | Module URL paths and stored expanded-tree state | **Not browser-tested** |
| 14 | Release validation | Multi-field validation for critical order fields; still some sequential business-rule validations | **Partial** |
| 15 | Test data | Administrator-only, typed-confirmed reversible archive markers for process records; no data deleted | **Partial**; does not archive master rows automatically |
| 16 | Bell/approvals | Bell uses pending accessible actionable documents, linked to Pending Approvals | **Not compared** against live approval queue |

## Files newly added / changed

`src/main.jsx`, `src/process-workspace.jsx`, `src/process-workspace.css`, `src/process-store.js`, `src/process-rules.js`, `src/process-fetch-ui.jsx`, `src/admin-control.jsx`, `src/in-app-dialog.jsx`, `src/in-app-dialog.css`, `src/backend/cloud-store.js`, `src/process-print.jsx`, `src/process-print.css`, `src/party-master.js`, `seeds/route-card-examples.json`, `supabase/migrations/20261208_atomic_process_numbers.sql`, `supabase/migrations/20261208_indexed_global_search.sql`.

## Deploy / verification requirements

1. Install Node **24.x**, then `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:sql`, and the relevant Playwright suites.
2. Verify both new SQL migrations on a Supabase **staging clone** and check RLS, execute permissions, existing function signatures, foreign-key references, and concurrent number allocation. They have **not** been run or deployed. Do not redeploy or reset existing storage tables.
3. Deploy the frontend and independently redeploy `supabase/functions/erp-admin-invite/index.ts` if the older Add Login validation still appears in your Supabase project (and only with a credential that has proper project access).
4. Exercise the actual documented chain and capture real document numbers: Sales Enquiry → Quotation → Sales Order → Work Order → Material Request → Material Issue → Route Card → Production Output → Outward QC → Delivery Challan → Sales Invoice → Customer Payment. **No such real chain was completed during this work.**
5. Verify actual Print tab, CSV download, record search, all Admin URLs, and the original unrelated flows with the same test account and permissions.

Keep production deployment blocked until these acceptance criteria are satisfied.
