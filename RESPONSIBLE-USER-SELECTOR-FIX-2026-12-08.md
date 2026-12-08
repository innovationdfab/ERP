# DFAB OneERP — Inward QC responsible-user fix

## Scope
Only the responsible-user selection controls were changed. Existing SQL, RPCs, Edge Functions, document numbering, print, navigation, and unrelated forms were not modified.

## Root cause
The process Assignment tab used the generic suggestion/text input for `assignment.user`. It did not restrict or reliably bind to an active employee identifier. Related legacy document header controls used a separate suggestion input.

## Changes
- `src/responsible-user-options.js` — derives active employees from the already present ERP state keys `dfab-erp-Users` and `dfab-live-department-users`; keeps employee identifier separate from display name.
- `src/responsible-user-select.jsx` — controlled required `<select>`, `Select responsible user` placeholder, active employee labels, and inline `No active employees available` error.
- `src/process-workspace.jsx` — uses this select in the Assignment tab and `Next Task Assigned to` header; keeps `assignment.user` and header synchronized; validates active employee before submit/release.
- `src/reference-form-controls.jsx` — applies the same select to the corresponding legacy form field.
- `tests/responsible-user-selector.test.js` — focused regression checks.

## Verification
- `npm test`: 259 passed, 0 failed.
- JSX parser diagnostics: none for edited JSX files.
- `node --check src/responsible-user-options.js`: passed.
- Vite build: NOT run successfully; dependencies unavailable in this environment.
- TypeScript check: blocked by pre-existing cloud-store Promise type error and missing vite/client type definitions.
- Live database status of `IQC/26-27/00003` before / after: NOT VERIFIED. This package has NOT been deployed and has NOT released the document.

## Deployment
1. Back up the working deployment and apply only the changed files.
2. With Node.js 24, run `npm ci && npm run verify` and correct any environmental or existing compiler errors before deploying.
3. Deploy frontend only; NO SQL migration is required.
4. In staging, open `/module/Inward QC`, select `IQC/26-27/00003`, choose an active employee under Assignment, save and release. Verify the status changed to RELEASED and Continue to Work Order is available.

Do not infer live release success from unit tests.
