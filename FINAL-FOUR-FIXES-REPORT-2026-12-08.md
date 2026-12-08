# DFAB OneERP — Final Four-Item Scope (8 December 2026)

Baseline: `DFAB-OneERP-Four-Blockers-v4-2026-12-08.zip`. No working modules, database records, or existing migrations were removed. The code was modified only for the four specific requests, with regression tests.

## 1. Inward QC Inspector — fixed in source

- Root cause: the `Inspector` document-header field and the validated `inspection.inspector` were independent. The generic suggestion control could accept visual text without updating the field used by release validation.
- `src/process-workspace.jsx`: Both Inspector controls now use native employee-list selects. The header and inspection model synchronize in both directions. Reopening an older record with an Inspector in its header migrates that value into the in-memory inspection model without changing the stored record until the user saves. Existing inspectors remain selectable for historical documents.
- Employee source: existing `dfab-erp-Users` and `dfab-live-department-users` lists, with no new RPC or SQL.

## 2. Purchase Indent BOM explosion — fixed in source

- Root cause: the generic source fetch copied finished-assembly line items straight into procurement documents.
- `src/purchase-indent-bom.js` (new): resolves an approved/active production BOM for each selected finished product, multiplies component quantities by order quantity divided by BOM base quantity, blocks unfinished BOM rows and finished-product components, preserves UOM, and never uses the finished item as the purchased raw-material line.
- `src/process-fetch.js`: SO/WO → Purchase Indents gets component lines; if BOM is absent for any product, a blank editable raw-material line is provided with a visible explanatory warning. Submission cannot succeed while that blank line is incomplete. The source lineage is retained and vendor selection is still mandatory.
- `src/process-store.js`: `Raise Purchase Indent` opens an editable draft before saving, so the buyer can choose a vendor and review raw materials. This does not silently reserve a finished product or auto-persist an invalid indent.
- No change to Purchase Orders, GRN, other fetch modes or document numbers.

## 3. QA/test isolation — fixed for the explicitly identified records in source; archive requires live database setup

- `src/test-record-isolation.js`: the exact confirmed QA references `SQ/26-27/00001`, `QT/26/0098`, `QT/26/0099`, `DC/26/0750` and exact QA customer/vendor names are hidden by default. No prefix/wildcard match can hide unrelated customers or documents. An explicit administrator override always wins.
- `src/test-record-governance.jsx`: `Select known QA candidates` preselects only matched entries, then administrator actions still require typed confirmation to mark and/or archive. Archive remains reversible and does not delete data.
- The existing `supabase/migrations/20261208_test_record_isolation.sql` is the necessary additive RLS-backed metadata migration if it has not already been installed. No new SQL changes were introduced in this patch. Other QA records may be marked by an administrator via Oversight.
- No existing business data was modified or removed.

## 4. Session restore — improved without changing sign-in/authorization policy

- `src/backend/session-refresh.js`: retries transient refresh errors once, preserves the existing token on non-401 errors, and never invalidates a saved session merely because a locally calculated expiry passed. A verified invalid-session 401 continues to invalidate the session.
- `src/main.jsx`: access check, data initialization, and test-record metadata retrieval now run concurrently *after* successful identity and first-password policy verification. The existing retry action can repeat session restoration in the same tab without reloading the site or discarding the token. No permission bypass and no per-navigation access recheck introduced.
- Exact dashboard paint time still depends on live latency and dataset size and was not measured on the deployed site.

## Verification

- `node --test tests/*.test.js` with locally available TypeScript dependency: **255 passed, 0 failed**.
- TypeScript parser/transpiler syntax diagnostics for all changed production JS/JSX: **0 syntax errors**.
- `npm ci --offline`: blocked by uncached `yocto-queue@0.1.0` and Node 22 instead of project's Node 24 requirement.
- `npm run lint`: blocked (`eslint` unavailable because install failed).
- `npm run build`: blocked (`vite` unavailable because install failed).
- `npm run typecheck`: existing TS error in `src/backend/cloud-store.js` plus absent Vite types. No claim of a clean production build.
- Real Supabase customer records, QC release, approval chain, and deployed browser routes: **not verified**. No changes were deployed to GitHub, Vercel or Supabase.

## Deployment / acceptance steps

1. Take a Supabase backup and check whether `erp_test_record_flags` and its two RPCs already exist. Apply the included additive migration in staging *only if missing*.
2. Use Node 24 and run `npm ci`, `npm run verify` from the root. Resolve environment and existing typecheck errors before deployment.
3. In a staging browser test, select an actual Inward QC employee and release QC. Raise an indent from a Work Order with an approved BOM; verify exact raw-material codes, UOMs and multiplied quantities. Repeat for an item without a BOM, adding raw materials manually.
4. Verify the named QA records are hidden in registers, dashboards and source pickers; use the admin toggle and typed archive action to verify recovery. Check regular customer/vendor entries are unaffected.
5. Verify a warm reload, a simulated transient refresh timeout, and a genuine expired/401 session. Run the full transaction chain before production release.

## Files changed

`src/main.jsx`, `src/backend/session-refresh.js`, `src/process-workspace.jsx`, `src/process-fetch.js`, `src/process-store.js`, `src/test-record-isolation.js`, `src/test-record-governance.jsx`, `tests/process-fetch.test.js`.

New files: `src/purchase-indent-bom.js`, `tests/v5-final-four-fixes.test.js`, this report.
