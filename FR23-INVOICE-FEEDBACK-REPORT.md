# FR23 — Invoice release feedback isolation

Baseline: FR22 Go-Live Fixes, 9 December 2026. Scope: the false Supabase error reported after successfully releasing SI/26-27/00005.

## Finding and correction

`InvoiceMail` was mounted whenever a saved invoice was displayed, including while its Workflow section was hidden. Its mount effect automatically invoked `erp-invoice-email` status; a network failure was rendered as the raw Supabase save-like error. This is a reproducible source of misleading feedback, independent of the atomic invoice commit. The exact production request responsible for the user's reported message has not been confirmed with a network trace.

The email setup check is now explicit, via the existing Check email setup button. Opening, saving and releasing invoices do not invoke the optional service automatically. A temporary email setup failure is a contextual non-fatal status message, not an invoice save error. Explicit email delivery retains its own error and send safeguards. The existing save confirmation, receipt recovery, real database rejection handling and SQL are unchanged. No live records were edited.

## Verification

- `npm test`: 358 passed, 0 failed (355 baseline + 3 regression tests).
- Focused tests: 29 passed, including actual JSX handler fixtures and the actual cloud-store commit path with failed post-commit read-back. The latter confirms a Released success event, no storage-error event, a single write and a clear write queue.
- `npm run typecheck`: passed for the configured target using a temporary Vite `ImportMeta.env` declaration; the declaration and global TypeScript symlink are excluded from both archives.
- JSX transpilation diagnostics and browser-test JavaScript syntax: passed.
- Full lint/build: not run successfully because ESLint and Vite are unavailable in this environment. Browser acceptance test was updated for the explicit setup check and network failure, but not executed. No production request or live release was attempted.

## Deployment

Apply the FR23 patch on FR22. Run `npm ci` if necessary, then `npm run verify`. Push the verified changes. No new SQL is required. Retain FR22 migrations already applied. For live acceptance, reopen SI/26-27/00005 without re-releasing it; verify status and that no automatic email-service request occurs. Verify a new authorized test invoice release shows success and remains released after reopening. Separately click Check email setup; a network failure must be explicitly identified as an email service problem. Real save rejections must remain visible. If a generic error still appears after confirmed release, collect the failed request URL and response status in DevTools Network (do not share JWTs or secrets).
