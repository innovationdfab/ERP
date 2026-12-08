# DFAB OneERP — v3 scoped remediation report (8 December 2026)

Baseline: `DFAB-OneERP-Workspace-d-Undefined-Fix-2026-12-08.zip`. Only the five items in v3 were targeted. **Staging candidate; not live-deployed or production-certified.**

## 1. Work Order approval circular dependency
- Root cause: both `validateReleaseChain` in the React-side rules and the deployed `erp_commit_process` stored function required Inward QC to release a Work Order, even before procurement/production could start.
- Fix: Work Order can reach APPROVED without Inward QC; *labour-type Sales Orders* and dispatch QC guards are unchanged. The additive `20261208_v3_work_order_release.sql` migration patches the already-installed process function only if it matches known release-gate statements. On mismatch it raises and rolls back instead of silently overwriting a different version. It also allows rejection of incomplete/orphaned drafts to release quantities.
- Files: `src/process-rules.js`, `supabase/migrations/20261208_v3_work_order_release.sql`.
- Deployment dependency: run migration in a staging Supabase project, with database backup and a permitted SQL editor. **Not installed on live Supabase in this delivery.**

## 2. Workflow action feedback
- Root cause: blocked workflow action buttons were disabled with only browser tooltip text; disabled controls could appear unresponsive. Existing `execute` error handler already displays a role=alert message for failed actions.
- Fix: keep current buttons and permissions unchanged; show a visible per-target blocking reason in the workflow section. Permitted actions continue to report server failures through the existing inline error. No new enabled no-op buttons.
- Files: `src/process-workspace.jsx`, `src/process-workspace.css`.

## 3. Reservation management and orphan cleanup
- Root cause: downstream active drafts reserve quantities, while archived or inaccessible downstream drafts are hard to locate. Old linked drafts also could not be deleted because inbound links were treated as downstream dependencies.
- Fix: Reservations panel on any saved process document. Quantities are grouped **per destination stage and source line** (ordered, reserved, consumed, available). Admin can explicitly reject a downstream draft (typed confirmation); rejects no longer reserve quantity. Pure, testable orphan scanner plus Admin → Oversight → Orphaned reservation cleanup to inspect and reject drafts referring to absent source documents. An unprocessed DRAFT with no outgoing child can be deleted and its incoming workflow link atomically removed. Existing released documents cannot be deleted through this path.
- Files: `src/process-workspace.jsx`, `src/process-store.js`, `src/process-fetch.js`, `src/process-fetch-ui.jsx`, `src/reservation-summary.js`, `src/reservation-cleanup.js`, `src/reservation-governance.jsx`, `src/admin-control.jsx`, migration above.
- Limit: orphan scanner is limited to saved process drafts in currently loaded Supabase UI-state collections. A missing server-side collection or permission error requires an administrator investigation, not an automatic deletion. Reserved quantities in other enterprise modules are not rewritten.

## 4. Resilient session restoration
- Root cause: previous eight-second timeout and generic error handler discarded credentials even on transient transport errors; the username was prefilled and might be appended if typed over.
- Fix: retry transient session-init calls once, retain stored session on timeout/network failure and show a Retry saved session control; clear session only after explicit 401/403. No auth revalidation on every client route. Periodic background refresh via existing session-refresh helper (10-minute interval when visible); login username starts blank on mount and selects all on focus. Existing interactive sign-in and sign-out handlers retained.
- Files: `src/main.jsx`, `src/backend/session-refresh.js`.
- Limit: automatic refresh cannot guarantee a full day of operation without a live integration test and valid server-side refresh-token rotation.

## 5. Test data isolation
- Root cause: stored QA/test classification existed, but a fresh ?test=1 run could lose its flag after SPA route navigation, and bulk archival was missing.
- Fix: an administrator's `?test=1` flag is retained per browser tab (sessionStorage) across client-side routes, or enabled in Admin → Oversight via a separate QA creation toggle. Newly saved process docs get an `is_test` marker and the existing admin-only test-record flag RPC is called; automatically forwarded children inherit the test marker. Admin can select **explicitly flagged** test records and archive a reviewed list in one action with typed confirmation. Existing data is never auto-classified or deleted; bulk updates stop and report partial completion if a save fails.
- Files: `src/test-record-isolation.js`, `src/test-record-governance.jsx`, `src/process-store.js`, `src/process-workspace.jsx`.
- Dependency: `supabase/migrations/20261208_test_record_isolation.sql` from the baseline must already be applied and its admin RPC permissions verified in staging.

## Verification
- `npm test`: **242 passed, 0 failed** using system TypeScript 5.8.3 for the invoice email test (not an app runtime dependency).
- Syntax: TypeScript transpilation diagnostics on changed JS/JSX sources: zero syntax errors.
- Production build: **not verified** (`vite: not found` because `npm ci` did not finish in this container, Node.js 22 present whereas app declares 24.x).
- Lint: **not verified** (`eslint: not found`).
- Typecheck: **not verified** (local type definitions absent/incomplete).
- Browser, deployment, Supabase RLS, migration execution, document approvals, stock and invoice chain: **not tested in this session**.
- No valid evidence to provide numbers from a fresh end-to-end chain; do not claim it passed. The existing production app was not modified.

## Staging instructions
1. Preserve the currently working production commit and take a Supabase database backup.
2. Use Node.js 24 in a clean project directory; run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
3. Confirm the baseline test-flag migration is installed in staging. Run `supabase/migrations/20261208_v3_work_order_release.sql` in staging once; an explicit error means the installed `erp_commit_process` definition differs, so stop and compare it before deployment.
4. In staging, create an enquiry → quotation → Sales Order → Work Order; approve the Work Order without inbound QC; verify Route Card and Material Request handoffs, then Material Issue.
5. Create/reject a downstream draft, verify the Reservations panel returns available quantities. Test missing-source orphan recovery, server authorization errors and link cleanup.
6. Check network interruptions during session refresh. Check QA-only session creation, bulk archive, hidden registers and pick lists with both admin/non-admin accounts.
7. Run the complete remaining production, QC, dispatch, billing and payment workflow against staging records. Record all document numbers and compare unchanged flows before production rollout.

No SQL has been executed remotely and no deployed instance has been changed by this package.
