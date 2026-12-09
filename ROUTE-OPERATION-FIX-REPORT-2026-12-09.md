# DFAB OneERP — Route operation controls (strict scope)

Baseline: DFAB-OneERP-Six-Item-Master-Followup-2026-12-09.zip. No original files deleted. 368 original files are byte-identical. No SQL migrations, authentication, numbering, master records, RLS, routes, print templates, or admin screen changes.

## Priority corrections

1. Add Process: the previous component disabled the control in view mode even for authorized editors. It now enters edit mode on the Operations tab, snapshots the existing document for optimistic concurrency, and appends a new uniquely identified editable operation using a functional state update. Missing operations arrays are safely treated as empty. Each row includes process, work centre, machine/vendor, setup/cycle time, quantity, progress, QC, remarks and remove. It does not invent actual manufacturing data. Permission and existing downstream-link protections remain in place, with an explicit reason.
2. Load master operations: uses the existing route master summary and detail collections, selects the actual master, synchronizes the revision and validates ACTIVE status, revision, presence and validity of operations. Missing/inactive/empty/mismatched masters produce a specific message. Loading a populated master copies actual ordered operations into the working document and does not assume completion or QC pass. Replacement of existing rows requires confirmation. The existing generic input already extracted event.target.value; no global input-handler rewrite was necessary. The earlier suspicion of an event-binding defect was not confirmed. The select is scoped to master identity to avoid ambiguous entry.
3. Production handoff: an empty route is explicitly blocked before continuing; completed operations, completed quantities, and required QC checks are still enforced. Save/approval validation directs route-specific errors to Operations. The original save path and existing database enforcement are preserved.

## Secondary issues

4. Task target date: the baseline already contains a required visible asterisk in Assignment and required header fields. Approval/release errors for missing assignment now also direct the user to Assignment.
5. Delivery Challan: the baseline labels its party Customer, but the Outward QC handoff could use the legacy vendor value. It now prefers the linked Sales Order customer. Without a verified customer it leaves the selection for the user instead of automatically committing an invalid challan. Existing Challan saves require a customer master; purchase/vendor workflows are unchanged. No free-text vendor requirement was added.
6. Reports: existing Generate Report instructions and deferred calculation are preserved. Auto-generating all reports would alter the existing report behavior and startup cost; no change made.
7. Vendor/Customer Price List: existing 10/25/50/100-row UI pagination and deferred price-record calculation are retained and verified by existing tests. This is client-side pagination over the existing authenticated cloud cache, not new database/server pagination. Live network load time has not been measured.

## Modified original files

- src/process-workspace.jsx
- src/process-rules.js
- src/process-fetch.js
- src/process-store.js
- tests/engineering-master-challan-scoped.test.js (updated assertion to reference the extracted helper; behavioral checks retained)

New files:
- src/route-operation-editor.js
- tests/route-operation-buttons.test.js
- this report

## Verification

- Full unit suite: 310 passed, 0 failed (303 existing + 7 new). The available global TypeScript installation was linked locally for test execution; node_modules is excluded from the package.
- Seven focused checks execute actual ProcessWorkspace JSX handlers using a synchronous React hook/element harness and a mock save, plus the actual master loader, route gates, and Challan source calculation. This is not a real browser or a live database transaction. The tests cover Add Process on a saved card, repeated addition, editable details passed to the save boundary, empty-master feedback, populated-master loading with real fixture rows in order, replacement cancellation, role/downstream guards, invalid revisions/status, forward gates, and linked customer selection.
- Syntax parsing of all seven changed/new JS/JSX files: passed.
- npm ci --offline: failed (uncached yocto-queue dependency). Local Node v22 differs from required Node 24.
- npm run lint and npm run build: unavailable because ESLint/Vite not installed in this environment.
- npm run typecheck: missing vite/client type declarations; full type checking not verified.
- No live browser, Supabase release, or deployment was performed.

## Live master-data prerequisite

The bundled summary for RC/26/0413 is ACTIVE, Revision R03; the bundled restored master data contains no operation detail collection for it. The current live master detail must be checked in the ERP. If empty, add the actual approved process sequence in Masters > Route Card, save and approve/activate, or manually add the verified operations on RC/26-27/00005. Do not fabricate process times, quantities, or mark QC as passed to bypass a gate. The user can then save, reopen, record actual completed quantities and QC, release, and continue to Production Output. If the live database rejects a valid save, inspect its exact error instead of modifying unrelated rules.

## Deployment

Use the patch contents relative to the existing project root, preserving .env. Run npm ci and npm run verify with Node 24. Then test both buttons in a browser and verify a save/reopen and actual operation completion in staging. Push only the changed/new files after checks pass. No new SQL or Edge Function deployment is required. Do not rerun earlier migrations.
