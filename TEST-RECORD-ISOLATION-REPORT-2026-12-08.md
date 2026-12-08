# DFAB OneERP — v2 issue 6: Test-record isolation

## Source baseline and preservation
- Based on `DFAB-OneERP-v2-Scoped-Engineering-2026-12-08.zip` (not a production clone).
- All document/master records, numbering, audit history, routes, login forms, global command search implementation, CSV handlers, and existing RPC signatures are preserved.
- Does **not** delete or auto-classify any user data. An administrator must explicitly mark each QA record; no text-pattern based deletion or automatic archiving.

## New behavior
1. Additive, tenant-scoped `erp_test_record_flags` table stores `is_test` (default false) and `archived` (default false) per storage-key + record number. Stored business documents and parties remain untouched.
2. SQL RPCs `erp_list_test_record_flags()` and `erp_admin_set_test_record_flag(...)` are new; they do not replace existing RPCs. The write RPC checks `erp_admin_is_admin()` and current organization. No direct table writes are granted.
3. Admin Control Center > Oversight > Activity history includes **Test record isolation**. Search and filter by classification. Each Mark as test, Archive, Restore or Return live action requires a typed confirmation. Archived records are never shown in normal ERP reads, even when test visibility is enabled.
4. The admin-only Include test records switch is off by default and does not persist between sessions.
5. Shared process registers and process fetch/source documents, legacy reference record lookups, party-master options, master customer/vendor registers, home dashboard cards, command-search results and cached report projections apply the same flag-filtering rules. Linked process documents referencing a hidden test party are excluded.
6. Read-only projections filter records. Existing collections are not rewritten during filtering, preventing the loss of hidden records on save.

## Changed/added files
- `src/test-record-isolation.js` (added; shared metadata and view filters)
- `src/test-record-governance.jsx` (added; admin user interface)
- `src/main.jsx` (metadata loading, read-only dashboard, search, master and reference filters)
- `src/process-store.js` (process register/source filtering)
- `src/party-master.js` (party picker filtering)
- `src/admin-control.jsx` (admin-only governance screen)
- `tests/test-record-isolation.test.js` (added; read-only visibility regressions)
- `supabase/migrations/20261208_test_record_isolation.sql` (added; secure additive table/RPCs)

## Deployment order
1. Back up the current Supabase database and test the new migration on staging.
2. Execute `supabase/migrations/20261208_test_record_isolation.sql` in project `jcqddfmmckjqncdnaccx` after the existing Admin Control migration. Confirm no SQL errors.
3. Deploy frontend; the original login works even if the new isolation RPC is temporarily missing, but a visible warning indicates isolation is **not active** until the SQL migration is installed.
4. In Admin > Oversight > Activity history, search `QA TEST` or the known document number; choose **Mark as test** and type the full confirmation exactly. Repeat for the intended QA documents and master parties. No rows are flagged automatically.
5. Check the Customers/Vendors registers, process registers, source-document picker, dashboard and reports with the test toggle off. Toggle on as an admin to inspect flagged (non-archived) test records, then archive a test record with typed confirmation and verify it vanishes even with the toggle on. Restore it and recheck.

## Verification
- `node --test tests/*.test.js`: **233 passed, 0 failed**.
- TypeScript JSX/JS syntax parse: 6 changed source files passed.
- The full `npm ci` did not finish in this environment; Node v22 is installed while project requires v24.
- `npm run typecheck`: blocked by incomplete `@types/estree` / `@types/json-schema` dependencies.
- `npm run lint`: blocked by missing ESLint executable.
- `npm run build`: blocked by missing Vite executable.
- Browser, real Supabase RLS, cross-user visibility, and end-to-end test chain: **not run** (no live project access).

## Known boundaries
- The SQL migration is required before test isolation becomes active on the deployed app.
- Records have to be individually marked by an admin. Old QA records are **not** removed automatically.
- Existing server-side report-generating RPCs are not modified. The standard frontend read paths are filtered; arbitrary external SQL/report clients that query raw tables directly do not inherit this client filter. To guarantee isolation in all future server-produced exports or integrations, those services must explicitly join `erp_test_record_flags`.
- This is a code candidate with passing unit tests, **not** a production-verified complete rollout.
