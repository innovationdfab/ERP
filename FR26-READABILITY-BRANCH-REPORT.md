# FR26 — required-field visibility, screen readability and transaction feedback

Baseline: `DFAB-OneERP-FR25-Print-Performance-Fixes-2026-12-10.zip`.

## Scope and limits
- The remote `fix/five-blockers` branch could not be reached (`Could not resolve host: github.com`). No push or merge was performed. FR25 includes the earlier persistent QC link and receipt-based dispatch/invoice recovery paths; their existing tests are retained. This is NOT an independently verified copy of the user's separate branch.
- Real, live Vendor master additions, HSN updates, RC/26/0413 process/time changes, and a live purchase order were not performed. The supplied snapshot has 422 vendor register rows, not evidence that every vendor is currently active/real in the live system. RC/26/0413 is a summary (R03, DWG-081); no approved operation details are included. Product detail tax mappings are absent from the seed. PRD-00081's HSN is user-reported, not an independent live verification. No fake vendor identities, HSN classifications, operation timings or live financial documents were inserted.

## Changes
- Explicit visible red required stars on process and legacy reference forms, including Task target date, Invoice Due Date, C Number, A Number, Work Order No on GRN, and Next responsible user. Legacy label aliases are resolved correctly. Actual mandatory rules and draft workflow are preserved.
- Screen-only style layer: form and table typography, wrapping labels, mobile form columns, visible keyboard focus, and horizontal table scrolling. Prior print CSS and document flows are untouched.
- Unconfirmed writes now have a separate persistent "Confirmation pending" notification; a definite failure remains a failure. The write safety lock and receipt-based reconciliation remain intact. Optional test-record flag failure is described as a secondary issue after a confirmed save, rather than a misleading connection error. No claim that live Supabase latency is fixed.
- `FR26-MASTER-TEST-READINESS.sql` is an optional **read-only** audit of the current active vendors, saved/missing product HSN, and the saved target route card details. It never writes data. Confirm tax/engineering details against actual source records before filling them. Do not automatically reset the restore marker or reinsert previously deleted vendors.
- Offline numbered PO test: uses a vendor row from the bundled snapshot and two explicitly synthetic QA lines with test-only tax fields, capturing the real save payload in a mock numbered commit. No live PO or external vendor communication.

## Verification
- Full Node test suite: 383 passed, 0 failed (377 previous checks and six added checks; one prior CSS-marker assertion updated to match actual rendered star).
- Configured TypeScript command: passed using globally available compiler and a temporary `vite/client` declaration. No shim is included in the package.
- Chromium fixture checks: 1280x800 and 390x844, six visible red stars, 13px table text, horizontal scroll containers, positive-width form columns; one mobile column. These are representative static markup/CSS fixtures, not deployed React route tests.
- Full lint and Vite build could not run because ESLint and Vite dependencies are unavailable locally. Node runtime here is 22; project requires Node 24. Full local build and browser acceptance tests are required before deployment.
- No new database migration, no live DB mutation, no removal of existing source files.

## Merge-safe deployment
1. In your existing local repository, check `git status` and save any existing work. Push the actual `fix/five-blockers` branch from your authenticated machine, and merge it into your deployment branch. Resolve any conflicts manually; do not choose wholesale replacement of the blocker branch's code.
2. FR26 is based on FR25, so apply the supplied standalone Git patch only after confirming the combined branch contains FR25. Run `git apply --check` then `git apply` if it matches. If not, use `git apply --3way` and review every conflict; don't force an overwrite. The full source ZIP is for reference/backup only when reconciling a diverged branch.
3. Run `npm ci`, `npm run verify`, and relevant browser tests on Node 24. Review the diff, stage only intended changed files, and push the reconciled deployment branch. Do not commit untracked credentials.
4. Use staging or existing admin test isolation to create a real two-line PO only after confirming the actual Vendor, products, HSN, quantities, rates, and assignee. Do not post fake times, stock movements or payments to production.
