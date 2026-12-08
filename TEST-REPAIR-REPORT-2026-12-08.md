# DFAB OneERP — Legacy Test Repair Report (2026-12-08)

## Scope and baseline
Source: `DFAB-OneERP-16-Issue-Engineering-Candidate-2026-12-08.zip`.

The original run: 219 reported tests, 204 passed, 15 failed. The 15 failures were 14 obsolete source-string expectations in 8 Admin-related test files, plus the invoice-email test module failing to load because TypeScript was not installed locally. These obsolete tests referenced superseded UX/logic (Name optional, department required, administrator checkbox, invitation-only account creation, and bulk password-init actions). The accepted Add Login implementation instead uses Email + one Role + confirmed Password with no Name or Department field.

## Fix made
Updated assertions and coverage in these eight test files:
- `tests/admin-console-navigation-v3.test.js`
- `tests/admin-create-login-validation-current.test.js`
- `tests/admin-editor-ux.test.js`
- `tests/admin-employee-provisioning-repair.test.js`
- `tests/admin-optional-role-selection.test.js`
- `tests/employee-password-ui.test.js`
- `tests/login-provisioning.test.js`
- `tests/saved-login-credentials-contract.test.js`

The tests now verify the current approved UI contract, protected Supabase provisioning RPC, server-side role validation, initial password state, password reset protections, admin access checks, and non-destructive SQL path. Kept invoice-email integration tests unchanged; their five scenarios passed when TypeScript was made available through a local global installation.

**No production source, SQL, Edge Function or runtime configuration files were changed.** No code behavior was modified just to pass an obsolete test. The new test suite contains 223 tests (the invoice-email module expands to five tests when its dependency loads, instead of one failed module).

## Verification (local Node 22.16.0)
- `node --test tests/*.test.js` with TypeScript provided from globally installed 5.x copy: **223 passed, 0 failed**.
- `npm ci --offline`: **blocked** by uncached `yocto-queue@0.1.0` and this environment uses Node 22 rather than project-required Node 24.
- `npm run lint`: **not executed to completion** (ESLint binary unavailable due to incomplete local dependencies).
- `npm run typecheck`: **failed** with existing cloud-store Promise type mismatch and missing Vite typings; no production files were touched.
- `npm run build`: **not executed to completion** (Vite binary unavailable due to incomplete local dependencies).
- Browser and live Supabase end-to-end testing: **not performed**, requires installed dependencies and authorized environment.

## How to verify in intended environment
Use Node.js 24 and a network-connected development environment:
```bash
npm ci
npm test
npm run lint
npm run typecheck
npm run build
npm run test:browser
```
Existing source typecheck/build errors, if any, should be investigated separately, without changing unrelated ERP workflows.

This is a **test-contract maintenance update**, not proof that the broader 16 ERP defects are fully fixed in production.
