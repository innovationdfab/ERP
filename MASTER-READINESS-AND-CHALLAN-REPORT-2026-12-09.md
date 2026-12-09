# DFAB OneERP — scoped master readiness and Challan update

Baseline: DFAB-OneERP-Products-Page-Fix-2026-12-09.zip. No unrelated refactoring, no existing files deleted, no SQL migration required. Preserve the already-applied live invoice trigger patches; do not rerun previous migrations.

## Scope and verification

1. Route card RC/26/0413: source restored summary lists Turbine Casing, DWG-081, R03, ACTIVE; supplied files do not contain its approved operation detail. Existing editor now tolerates missing/empty details; list identifies active records without valid operations; save and approval use route validation. Transaction loader checks operation names and keeps existing zero-time fallbacks. Actual approved operation sequence, machines, times and QC checkpoints must be entered by engineering; no fabricated rows inserted. Existing number/revision retained; save via existing atomic master write, then authorized status action to ACTIVE.
2. Delivery Challan: corrected party type in process-schema.js and reference-forms.js from Vendor to Customer, so the existing customer-master picker and new-document save guard use Customer. Purchase and other vendor documents are unchanged. Focused test checks actual master selection. Existing historical parties were not rewritten.
3. Released test records: added explicit admin-only Archive as test action with document-specific typed confirmation, using existing protected erp_admin_set_test_record_flag RPC. Original documents and audit history retained. No delete bypass. Restore via Admin → Oversight → Activity history → Test record isolation. Review test-chain dependencies and stock/report totals first: test visibility affects live projections, and archiving is not a stock reversal. Requires the previously supplied test-record isolation migration to have been installed; if not installed, use that migration only after staging verification.
4. Registers/reports: Customer/Vendor/Prospect shared list now opens with All by default; current transaction registers already load by default. Report screens clearly explain that parameters and Generate Report are required; existing report calculation/export flow unchanged.
5. Vendor/Customer price lists: page the rendered list in 10/25/50/100 rows (default 25); search still covers full master list and selection/price storage unchanged. No database-side pagination: existing ERP loads authenticated shared collections. Process Price List rendering unchanged. Browser performance not measured.
6. Task target date: required indicator and accessible required state; header Target Date and Assignment date use same value and update path; validation errors direct users to Assignment. Existing release validations preserved; draft rules unchanged.
7. Other HSN values: no reliable classifications supplied; no data changes. Run MASTER-DATA-READINESS.sql (read-only), export missing-product report; use Masters → Products → Taxation details and enter verified HSN for each applicable product. Do not assign Turbine Casing HSN to unrelated products.
8. BOM: editor supports verified component scrap %, validates positive base/component quantities, known raw-material master codes, no finished item self-reference, and valid scrap before submission/activation. Existing summary-only BOMs are identified; current indent explosion uses saved components and scrap. Actual approved component list/quantities not supplied; no live BOM created or approved. BOM/26/0013 is the restored summary for Turbine Casing, not evidence of a completed approved BOM. Summary CSV import is unchanged and cannot supply component detail. User must edit that record or use the correct live BOM revision. The current procurement workflow remains untouched.

## Files
- src/main.jsx (engineering masters, party list initial view, price list paging, report hint)
- src/process-schema.js, src/reference-forms.js (Delivery Challan party)
- src/process-workspace.jsx (test archive, task date, route master loading)
- src/engineering-master-readiness.js (new scoped validation)
- tests/engineering-master-challan-scoped.test.js (7 tests)
- MASTER-DATA-READINESS.sql (read-only inventory query, no deployment migration)
- this report

## Checks
- Original suite after targeted changes: 289/289 passing.
- Expanded unit suite: 296/296 passing, including 7 new focused checks. Some checks are static JSX contracts; pure validation and quantity calculations tested directly. Global installed TypeScript was linked locally to run tests (not packaged).
- All changed JS/JSX and test files: zero TypeScript parser diagnostics.
- npm ci --offline: blocked by missing cached yocto-queue@0.1.0. Node 22.16.0 here, project requires 24.x.
- npm run lint: eslint missing; npm run typecheck: vite/client declarations missing, ImportMeta.env unresolved; npm run build: vite missing. No full build/lint/typecheck success claimed.
- Live Supabase, browser acceptance and real record mutations unverified. No Vercel deployment performed.

## Deployment and actual data completion
Extract changed files into the existing project (preserve .env and .git). Run npm ci and npm run verify on Node 24; only deploy after passing checks. Use existing authenticated ERP operations for master updates. Do not disable RLS or remove release guards. Verify RC/26/0413 loads the approved real operations, a customer Challan saves, archived test records stay excluded, price list pages work, task date is marked, HSN inherited and BOM-based indent contains only actual raw material. Never change a posted transaction to fix master data retroactively without reviewing the proper correction workflow.
