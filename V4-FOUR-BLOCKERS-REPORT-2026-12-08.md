# DFAB OneERP — Four-blocker scoped update (8 Dec 2026)

Baseline: `DFAB-OneERP-v3-Scoped-Workflow-Fixes-2026-12-08.zip`.
This is a **staging candidate**, not a live-verified production release. Nothing was deployed or applied to the Supabase database in this workspace.

## 1 Work Order release
- Existing frontend release validation already allows manufacturing Work Order approval without inward QC.
- Earlier migration failed because it searched only the public `erp_commit_process` wrapper. The new guarded `supabase/migrations/20261208_v4_wo_indent_compatible.sql` looks first for `erp_commit_process_base_v2(jsonb,jsonb,text)` and only otherwise the public function. It replaces only the exact Work Order QC condition; other QC and invoice checks remain. A mismatch aborts the transaction instead of overwriting an unrecognized function.
- Deployment-dependent. The live function definition was not available and the migration was **not executed**. A SQL editor failure requires the read-only function diagnostic, not an unconditional CREATE OR REPLACE.

## 2 Sales Order / Work Order to Purchase Indent
- `src/process-schema.js`: add Purchase Indent as a new branch for manufacturing Sales Orders and Work Orders. Existing next-stage destinations are preserved.
- `src/process-fetch.js`: allow the two source types in the Purchase Indents fetch UI.
- `src/process-workspace.jsx`: label the handoff “Raise Purchase Indent” for clarity; continue to use the existing source-linked, numbered, permission-checked document save code.
- SQL migration adds only `Sales Orders → Purchase Indents` and `Work Order → Purchase Indents` into the existing ERP process-edge table with ON CONFLICT DO NOTHING.
- The supplier/vendor must be picked from the existing vendor master; the customer name is not copied into a supplier field. A source-linked indent still requires existing approval, vendor and document validations.

## 3 Test data isolation
- Already in baseline: `supabase/migrations/20261208_test_record_isolation.sql` holds admin-controlled `is_test` and `archived` metadata; source projections, registers, search/report and source pickers hide flagged records; admin can include tests or bulk archive.
- `src/test-record-governance.jsx`: added reviewable, typed-confirmation **bulk mark as test** for selected records, plus existing bulk archive. Search the exact numbers or QA party names, select matching records, confirm marking, then archive. No records are auto-tagged or deleted. The existing `?test=1` administrator session mode remains.
- Prerequisite: apply the baseline isolation SQL, grant administrator access and confirm flag RPCs against staging. Tests cannot verify live records before they are explicitly flagged.

## 4 Session restore
- `src/main.jsx`: skip unnecessary refresh-token exchange when a cached token has more than 90 seconds remaining. Keep the existing transient retry, 8-second hard timeout and token retention on network errors. After verifying identity and the temporary-password requirement, run ERP access lookup and UI-state loading concurrently to reduce startup latency. The login/initial-password ordering is preserved by the regression suite.
- The existing background refresh and 401/403-only invalidation paths are unchanged. Exact warm-load timing and full-day refresh-token behavior require browser/network testing.

## Verification
- `node --test tests/*.test.js`: **247 passed, 0 failed** (5 new scoped tests; one legacy navigation test updated for the explicitly requested new branch).
- TypeScript transpilation syntax checks: 5 changed JS/JSX files passed.
- npm install: did not complete here; environment runs Node.js 22 but project requires Node.js 24. Thus lint, full typecheck, Vite build and browser tests **not verified** in this container.
- No live Supabase RLS tests, SQL execution or end-to-end invoice/payment chain were performed; no new document numbers can truthfully be reported.

## Deployment sequence
1. Preserve your deployed commit, back up Supabase and test in staging. Confirm the correct Supabase project ref in the dashboard; previous briefs contained inconsistent IDs.
2. Confirm `20261208_test_record_isolation.sql` is installed, then run the guarded `20261208_v4_wo_indent_compatible.sql` against staging. **Do not rerun the previously failed v3 migration.** If it fails, inspect the live function using the diagnostic SQL instead of bypassing its guard.
3. Under Node.js 24 run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then browser smoke tests.
4. Use the UI to approve WK/26-27/00003 and raise a Purchase Indent from the Sales Order and Work Order; approve the indent, fetch it to Purchase Order, then GRN and inward QC. Verify the unchanged route card/material flow.
5. In Admin → Oversight, review and manually flag the exact QA records, then archive. Confirm their absence in registers, dashboards, source pickers and reports with the test-record toggle OFF; confirm reversible visibility when enabled.
6. Test idle/resume, temporary network loss and refresh-token rotation in staging before promoting to production.

This update intentionally does not alter print, global search, CSV export, numbering RPC, route-card editor, dashboard counts, or existing other workflow paths.
