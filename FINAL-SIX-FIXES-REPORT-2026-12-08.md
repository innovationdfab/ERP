# DFAB OneERP — Six Remaining Flow Corrections

Date: 2026-12-08
Source baseline: `DFAB-OneERP-IQC-Responsible-User-Fix-2026-12-08.zip`
Target repository: `https://github.com/innovationdfab/ERP`

## Scope and changes

1. **Invoice due date** (`src/process-workspace.jsx`, `src/process-fetch.js`): Added editable `Invoice Due Date` to Delivery Challan details. When generating a *new* Sales Invoice, copy the date if valid and on/after invoice date, otherwise set invoice due date to invoice date plus 30 days. Match Credit Days to the chosen date. Preserve manually edited dates on existing invoices. No SQL changes.
2. **Product HSN** (`src/process-fetch.js`, `src/process-store.js`, `src/process-print.jsx`, `src/process-workspace.jsx`): Fill an empty line HSN from the existing product master and its stored product details (code or description match). Preserve explicitly entered HSN. Do this when fetching documents, loading existing documents and generating print output. This does not edit existing stored records until an authorized user saves them.
3. **Purchase Indent BOM** (`src/process-fetch.js`): Preserve the previously implemented approved-BOM explosion into RM rows, and prohibit release of older fetched indents that still contain the source finished product as an RM line. The existing "no approved BOM" workflow retains a blank, editable RM placeholder and explanatory warning. For an older indent containing FG lines, reopen and Fetch from the SO/WO to regenerate its RM lines. It is not rewritten automatically.
4. **QC to Work Order** (`src/process-store.js`, `src/process-workspace.jsx`): Search the upstream linked-document chain (including QC → Output → WO and QC → GRN → PO → Indent → SO) for the original Work Order. Reopen it instead of creating a duplicate. Detect ambiguous multiple Work Orders and fail safely; when no matching Work Order can be found, require an explicit confirmation before creating one.
5. **Session and splash** (`src/main.jsx`): A slow restore no longer forcibly cancels a valid in-progress session or shows the login form at the eight-second deadline. A retry control appears while preserving session state. A 403 does not delete the signed-in identity; an explicit 401 invalidates it. Parallelize independent access, data and QA metadata requests after identity validation on login. Existing automatic token refresh/retry remains unchanged. Actual 2-second load time is not proven.
6. **Reservations** (`src/process-store.js`, `src/process-workspace.jsx`): Retain the existing typed-confirmation "Reject draft and release" control; additionally provide admin-only action for hidden saved downstream drafts and admin-only cleanup for genuinely orphaned workflow links. The orphan detector reads **raw unfiltered cloud state** so archived/hidden QA records are not accidentally treated as missing. Every destructive-state-changing action requires typed confirmation. Neither tool deletes existing source documents. A live release of WK/26-27/00002 is **not verified**.

## File impact

Changed runtime files:
- `src/main.jsx`
- `src/process-fetch.js`
- `src/process-print.jsx`
- `src/process-store.js`
- `src/process-workspace.jsx`

Changed old tests (updated obsolete expectations for session timeout/403 semantics):
- `tests/v2-scoped-contract.test.js`
- `tests/v3-workflow-safety.test.js`
- `tests/v4-four-scoped-blockers.test.js`

Added tests:
- `tests/final-six-flow-corrections.test.js`

Everything outside the above files and this report matches the source baseline. No Supabase migration, RLS, Edge Function or stored document rows were changed.

## Verification results

- `node --test tests/*.test.js`: **270 passed, 0 failed**.
- TypeScript parser/transpilation diagnostics for changed JS/JSX: **0 syntax errors**.
- `node --check` for changed plain JS modules: passed.
- `npm ci`: failed because the environment could not install all packages (one run returned npm internal exit handler error; offline run had uncached packages).
- `npm run build`: **not verified** (`vite: not found` due to incomplete install).
- `npm run lint`: **not verified** (`eslint: not found` due to incomplete install).
- `npm run typecheck`: blocked by missing declaration packages (`estree`, `json-schema`). The Node.js available here is 22.16.0, while the project requires 24.x.
- Live Supabase: no access/credentials for real transactions; the six production acceptance cases have **not** been executed. In particular, no real Sales Invoice/Payment or reservation cleanup has been carried out.

## Safe installation and validation

1. Keep a backup of the current deployed ERP and repository. Copy the updated source files into the matching project tree; preserve `.env`.
2. Install Node.js 24.x and run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
3. In staging, verify Delivery Challan → Sales Invoice with correct due date and HSN; Purchase Indent via approved BOM and no-BOM fallback; QC → existing WO; saved-session recovery; and the Reservations controls on a known draft.
4. Only after those checks pass, commit and deploy the changes; confirm Vercel deployed the new commit SHA.
5. No SQL is required by these source corrections; existing production database data must remain intact.

**Release status: unit-tested engineering candidate, not production-certified.**
