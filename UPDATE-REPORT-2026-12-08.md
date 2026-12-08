# DFAB OneERP — scoped repair report (2026-12-08)

Baseline: user-provided ERP-main.zip, unchanged elsewhere.

## Code changes in this package

1. Login: `src/main.jsx` no longer clears the entered password immediately after a Supabase Auth grant while ERP access and initialization are still pending. Successful workspace initialization clears it. Existing error reporting and `finally` loading cleanup remain.
2. Print: NOT IMPLEMENTED. The current print action uses `window.print()` and a fully featured A4 document route is still required.
3. Global search: NOT IMPLEMENTED. Backend indexed search RPC and record routing are still required.
4. CSV: Process register CSV now exports filtered rows using the requested date-prefixed filename and reports exported row count or failure in the existing notice area. Other register exports need separate validation.
5. Route card masters: NOT IMPLEMENTED. Requires master CRUD and audited operation persistence, not just UI changes.
6. Production Output: Existing draft documents now expose a release/submit button in the process document view for users with approval permissions. Existing release and QC chain validations are retained; full live flow not verified.
7. Sales invoice: NOT IMPLEMENTED. Fulfilment/invoicing reservation rules require coordinated transaction and database changes.
8. Numbering: NOT IMPLEMENTED. Server-side transactional sequences require schema and RPC review.
9. Party master lookup: NOT IMPLEMENTED. Requires input and server-side validation across registers.
10. Status chips: Process registers now derive status chips from actual statuses present in the current register, including RELEASED and other statuses, rather than hard-coding a limited subset. Other legacy registers remain unchanged.
11. Dashboard counts: NOT IMPLEMENTED.
12. Admin routing: NOT IMPLEMENTED.
13. Navigation persistence: NOT IMPLEMENTED.
14. Aggregated release validation: NOT IMPLEMENTED.
15. QA test data filtering/archive: NOT IMPLEMENTED. No live data touched or deleted.
16. Notification count: NOT IMPLEMENTED.

### Existing invite function
`supabase/functions/erp-admin-invite/index.ts` already supports email, role and password without requiring name or department. Actual live backend version still requires deployment by someone with Supabase Edge Function deployment permissions.

### Verification
- `node --test tests/*.test.js`: 204 pass / 15 fail. The untouched original ERP-main.zip produces exactly the same pass/fail count and same 15 failing test names. No new failures in the available unit suite.
- `npm ci`: did not complete in execution environment. Repository specifies Node.js 24; local runtime is Node.js 22.16.0.
- `npm run build`, lint, typecheck and live browser checks: NOT VERIFIED.
- Live Supabase document chain: NOT VERIFIED — no authorized ERP project credentials or test records available.

**Do not deploy or replace the production baseline on the assumption that all 16 fixes are complete.** Review and complete remaining acceptance criteria before production rollout. No SQL was applied, existing data was untouched.
