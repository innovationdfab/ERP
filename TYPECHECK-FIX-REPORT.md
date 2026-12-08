# DFAB OneERP — Cloud write queue type-check correction

## Original failure
`src/backend/cloud-store.js:349`: TypeScript TS2322, `Promise<string>` cannot be assigned to `Promise<void>`.

## Root cause
`let writeQueue = Promise.resolve()` inferred the queue as `Promise<void>`, but the numbered document-creation operation correctly resolves to the assigned document number (`string`). This mismatch affects static checking only.

## Change
Added a JSDoc declaration `/** @type {Promise<unknown>} ... */` directly above the existing `writeQueue` initialization. `Promise<unknown>` safely accepts both void and string-producing queued operations, preserves the original sequencing and rejection propagation, and does not affect runtime JavaScript behavior.

## Verification
- `npm test`: 270 passed, 0 failed.
- TypeScript targeted check: passed with temporary local type definitions to compensate for missing dev dependencies; the original TS2322 is gone.
- `npm run lint`: not run successfully; ESLint executable absent from the local dependency installation.
- `npm run build`: not run successfully; Vite executable absent from the local dependency installation.
- No SQL changes or Supabase RPC changes.

## Deploy
Copy `src/backend/cloud-store.js` into the existing project without replacing other files, then `npm ci`, `npm run verify` on Node.js 24. Commit and push only after the full verify succeeds.
