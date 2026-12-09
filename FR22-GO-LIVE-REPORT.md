# DFAB OneERP FR22 — scoped go-live corrections

Baseline: FR21 Dispatch Recovery Fix, 9 December 2026. No existing files deleted. All changes are scoped to dispatch/invoice recovery, customer and QC linkage, named test-record archiving, and required indicators.

## Changes and acceptance status
1. Challan approval: 120-second browser request window for dispatch/invoice saves, progress indicator and locked action during confirmation, bounded receipt-based read-back, one retry only when the original snapshot is confirmed unchanged. The additive SQL creates two SECURITY INVOKER dispatch-only wrappers with a 55-second statement timeout, delegating the existing protected commit RPCs. Hosted Supabase API/gateway constraints still apply. This does not optimize the original queries or prove approval latency.
2. Delivery Challan Customer: resolve only from authoritative Sales Order ancestry; do not retain stale vendor/manual customer if unresolved. Display Customer, with a read-only derived value. Existing permissions and party checks remain.
3. QC: remove SO-only creation path for new Challans. Existing SO-based Challans may use Link matching QC when exactly one passed QC matches the sales order, line identity and remaining quantity. Otherwise use explicit Fetch/Save QC link. Preserve commercial values and due date; no bypass of QC or quantity gates.
4. Invoice continuation: visible busy state and failure feedback; prevent duplicate button activation while opening and confirming numbered save. Keep existing invoice reopening and workflow gates.
5. Uncertain writes: receipt-based confirmation for Challan, QC link and invoice saves; do not report a confirmed committed transaction as a failed fetch. If the outcome cannot be confirmed, retain the safety lock. No blind retries.
6. Exact archive action: existing Admin test-record governance screen offers Archive 8 go-live test documents. Review selection, type ARCHIVE 8 TEST DOCUMENTS. Uses existing authorized test-record flag RPC; includes canonical and legacy copies, refuses missing targets, reports partial failures. Targets DC/26-27/00003 through 00006, RC/26-27/00004, SO/26-27/00004 through 00006. No automatic deletion or live execution. Archive is reversible visibility metadata, not reversal of stock, financial entries, quantities or linked reservations. Check dependencies and posted transactions before using real stock or accounts.
7–9. Actual route operations and times, remaining product HSN, approved BOM: pending verified engineering/tax master data; no invented data and no live changes.
10. Existing target date, invoice due date and responsible-user indicators retained; Sales Order C Number and A Number marked required.
11–12. Existing price-list client-side pagination and report auto-generation retained. Server performance and live UI not measured.

## Verification
- Node v22.16.0: `node --test tests/*.test.js`: 355 passed, zero failed. Local TypeScript package supplied through existing global installation.
- Configured `npm run typecheck`: passed using temporary Vite ImportMeta declaration (not shipped). Not a full project TypeScript/browser verification.
- Full lint and Vite build unavailable: ESLint/Vite dependencies missing in local environment. SQL wrappers statically checked, not applied to a database. No live approvals, invoice releases, archives or Vercel deployment performed.
- ZIP contents compared against original FR21 and CRC tested. No production data modified.

## Deployment and checks
1. Back up database; test migration `supabase/migrations/20261209_fr22_dispatch_timeout.sql` in staging. It checks required existing signatures and reports two new routines with statement_timeout=55s and security_invoker=true. No shared function rewrites, RLS changes or global timeout settings. The browser only falls back to the original RPC on definitive missing-function response, not an uncertain error. Without migration the new server timeout does not apply.
2. Apply changed-files patch to existing repository, preserve .env and .git, use Node 24, run npm ci and npm run verify. Do not deploy if verification fails. Commit/push and confirm Vercel uses the new commit.
3. Test an eligible non-archived Challan: verify SO customer, save QC link, reopen, approve once, confirm status, click Continue to Sales Invoice once, release and confirm payment path. Test loss of response and a competing update in staging. If latency remains high, run read-only FR22-DISPATCH-PERFORMANCE-CHECK.sql during a slow approval; investigate waits and query cost before altering shared database routines.
4. Review named test documents, dependencies and stock/accounts before archiving; verify hidden and reversible. Existing test-record migration must already be installed. Complete actual master operations, HSN and BOM via existing master controls before go-live.

## Preservation and changed files
370 original files unchanged, 13 modified, 4 added, 0 deleted.

- `FR22-DISPATCH-PERFORMANCE-CHECK.sql`
- `FR22-GO-LIVE-REPORT.md`
- `src/backend/cloud-store.js`
- `src/backend/supabase-rest.js`
- `src/process-fetch-ui.jsx`
- `src/process-fetch.js`
- `src/process-store.js`
- `src/process-workspace.css`
- `src/process-workspace.jsx`
- `src/test-record-governance.jsx`
- `src/test-record-isolation.js`
- `supabase/migrations/20261209_fr22_dispatch_timeout.sql`
- `tests/challan-qc-linkage.test.js`
- `tests/cloud-store.production.test.js`
- `tests/fr22-go-live.test.js`
- `tests/master-readiness-followup.test.js`
- `tests/route-operation-buttons.test.js`
