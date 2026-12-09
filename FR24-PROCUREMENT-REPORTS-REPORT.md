# DFAB OneERP FR24 — Procurement, GRN and report readiness

Baseline: `DFAB-OneERP-FR23-Invoice-Feedback-Fixes-2026-12-09.zip`. Only the eight requested items were addressed. No original files deleted; 383 of 389 original files are byte-for-byte identical. Five existing production files and one existing test file changed; two production helpers, one regression test file and this report added.

## Changes

1. Purchase Orders: new and existing saves require an exact current Vendor master name, at least one nonempty product line, a positive finite quantity and a populated HSN. A dash is not an HSN. Existing general monetary and quantity validations remain. Product-master HSN autofill remains. The numbered handoff to a PO now always opens the unsaved PO editor for review instead of creating a PO before validation. A PO must be valid before a new GRN handoff can be created. Existing GRNs can still be reopened.
2. The PO Vendor dropdown excludes invalid saved/free-text values, warns about an invalid old name, and requires a real master selection. No vendor records are inserted or altered.
3. HSN warning is displayed inline on each missing line in the shared transaction editor. POs block saves with missing HSN; invoices retain their existing HSN rule. Other transactions retain their existing save rules and display the warning. No HSN classifications fabricated.
4. Visible required markers and navigation shortcuts for Task target date, Invoice Due Date, Sales Order C Number/A Number, and GRN Work Order No. GRN supplier invoice fields and PO reference date also marked to match existing release rules. Existing invoice due-date keys and validation unchanged.
5. Obsolete page names Goods Receipt Note, Work Orders, Report, and singular Purchase Order resolve to the canonical pages GRN, Work Order, Reports and Purchase Orders, including direct links, browser history and search hits. The task transaction selector uses the canonical PO/GRN names. No historical collections deleted; canonical role access checks remain.
6. GRN/26/0811 has an existing IQC/26/0512 in the bundled restored summary data. The actual forward handler now reopens a unique existing matching Inward QC by source/reference or exact legacy GRN header when no conflicting source is present. Hidden or ambiguous QC is blocked with guidance. The legacy GRN is not silently released or posted, and no new QC is created from an unreconciled summary. If the live data is different, the user sees the original-data reconciliation instructions. Inward QC reconciliation also has explicit guidance. Review original dates, source, quantities and inspection before releasing; do not post already-posted receipts again.
7. System > Application > Report Settings now lists the 77 report definitions already implemented in the application. Defaults merge with saved settings, respect stored overrides, and retain custom rows. Open Report actions use canonical view access. The default catalog is computed on opening (no automatic database write). Existing configuration changes persist through the existing CRUD mechanism. Actual report pages retain automatic generation and manual refresh.
8. Vendor/Customer Price List defaults to 10 rows per page with existing 10/25/50/100 controls; selected price rows are paged too. Memoized source filtering and selection-scoped history lookup reduce unnecessary work. This is client-side paging; the shared ERP hydration still loads the master data and has not been redesigned. Database performance has not been benchmarked.

## Verification

- `npm test`: 368 passed, 0 failed (358 baseline tests and 10 new tests; two older structural checks adjusted for the requested behavior).
- Focused tests exercise actual saveProcessDocument rejection for new/existing invalid POs, actual forwardProcessDocument unsaved PO handoff, actual restored GRN/26/0811 -> IQC/26/0512 reopening, missing/hidden/ambiguous QC handling, default catalog and aliases, selected price lookup, required-field/HSN markers and syntax.
- JS/JSX transpile syntax checks passed for all seven changed/new production files.
- Configured `npm run typecheck` passed using global TypeScript and a temporary local Vite client declaration (not shipped). This project script checks src/erp-utils.js and dependencies; it is not a complete React type check.
- `npm run lint` and `npm run build` blocked: eslint and vite not installed. `npm ci --offline --ignore-scripts` failed ENOTCACHED (yocto-queue). Runtime Node v22.16.0; project declares Node 24.x. Full browser build and production acceptance not verified.
- No new SQL migration, no database writes performed against live Supabase. PO validation is enforced at the application validation/save boundary and PO handoff; no new database trigger or RPC-level constraint was installed. Existing permissions and database validations preserved.

## Deploy / acceptance

Use Node 24, extract the patch into the existing FR23 repo without replacing .env or .git, then run `npm ci` and `npm run verify`. Commit only the patch files after verification and push main. Confirm the deployed commit. If FR23 is not installed, use the full project while preserving environment and Git configuration. No new SQL migration required for this application patch.

Test in staging or approved QA mode: 1) save PO without items, invalid vendor, missing HSN, then with verified complete fields; 2) create PO from approved indent and verify unnumbered draft review; 3) reopen GRN/26/0811 and the existing IQC/26/0512 if present, never re-post previously posted stock; 4) open old URLs and verify canonical pages; 5) open Report Settings and actual report; 6) page both price lists and check search; 7) confirm FR23 dispatch/invoice feedback behavior remains intact.
