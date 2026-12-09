# DFAB OneERP — scoped dispatch and route-card corrections (FR18 candidate)

Baseline: `DFAB-OneERP-Route-Operation-Buttons-Fix-2026-12-09.zip`. Only the five issues in the user's latest brief are in scope. No SQL, existing data, numbering, RLS, admin, print or authentication changes are included.

## 1. Delivery Challan customer

Root cause in the supplied source: the previous QC-to-DC customer correction looked only for a direct Sales Order reference on the QC record. It did not follow the saved QC → production → work order → sales order source chain. The generic party-conflict check could also reject a re-fetch into an existing DC containing the wrong vendor.

Changes: `src/process-fetch.js` resolves the exact saved Sales Order via primary source ancestry, falling back only to an unambiguous saved reference. It uses that order's customer instead of the QC party, refuses to switch an existing DC to a different known order, and keeps the manual customer-master selection when the order cannot be resolved. `src/process-workspace.jsx` displays the linked order's customer and preserves its existing master validation. `src/process-store.js` normalizes the customer before committing a saved DC; a historical record is not changed simply by viewing it.

Test evidence: the fixture models an existing DC with a vendor party, an order with customer ALPHA TRADING CO, and an indirect QC source chain. Re-fetch restores the customer, leaves the document number, assignment, manual remarks and due date intact, and retains the original product/line ancestry. An unrelated order and ambiguous/cyclic lineage are not silently selected. The actual save function is tested against a captured mock atomic commit, not the live database.

## 2. Delivery Challan / Outward QC link

Root cause in the supplied source: the default DC Fetch source was Sales Orders (or an existing saved source), although release requires passed Outward QC. The UI release check can recognize a direct source, but the supplied database release guard uses `references['Outward QC']`.

Changes: `src/process-fetch.js` makes passed Outward QC the first DC fetch source, retains the other existing source options, and respects configured workflow gates. `src/process-fetch-ui.jsx` defaults the DC dialog to Outward QC even when the old DC was sourced from a Sales Order; shows the resolved order customer and an explanation if there is no eligible QC. `src/process-workspace.jsx` shows the QC linkage or a direct Fetch action for unapproved DCs. Re-fetch persists the QC as `source`, writes the QC and Sales Order references, and preserves source-line identities. `src/process-store.js` also restores a missing QC reference from the actual direct source at save time. Existing quantity reservation, QC pass, permissions and release validation remain enabled.

Tests: actual FetchDialog event handlers are exercised in a JSX state/element harness; the tests check source selection, replacement confirmation, onFetch, QC/order references, current-draft reservation exclusion, non-passed QC rejection, and the saved payload. A subsequent Sales Invoice fetch fixture preserves the due date, HSN and customer. Tests do not execute the live PostgreSQL function.

## 3–4. Route Card Add Process / Load master operations

Changes: `src/process-workspace.jsx` explains that the active master is selected from the dropdown, shows the selected revision and whether saved operations exist, and rejects an invalid/inactive selection. Loading still requires an active master with saved operations; manual Add Process still works without a master, as it did in the previous verified handler. No manufacturing processes, setup times or cycle times are fabricated. Tests invoke both existing handlers, including the blank master case and the empty/populated master fixtures. Downstream and role protections stay in place.

## 5. Task target date

Changes: the existing required field marker and binding are retained; an explicit missing-date notice and an Open Assignment action are shown on draft/pending records. The Assignment tab explains the required markers. The date still uses the existing assignment/header fields and release validation.

## Files changed

Production: `src/process-fetch.js`, `src/process-fetch-ui.jsx`, `src/process-store.js`, `src/process-workspace.jsx`.
Tests: `tests/process-fetch.test.js` (generic QC fixture uses PASSED for dispatch; assertions unchanged), `tests/route-operation-buttons.test.js` (blank-master regression), new `tests/challan-qc-linkage.test.js` (nine tests). No original file deleted. 370 original files are byte-identical; six original files changed, four of them production source. No schema or SQL file changed.

## Verification

- Baseline: 310/310 tests passed.
- Updated: `npm test`, 320 passed, 0 failed. Tests use the installed global TypeScript linked into the temporary local environment; no dependencies or node_modules shipped.
- `node --check` on the changed JS files passed; TypeScript JSX parsing returned zero diagnostics on the changed JSX files.
- The complete lint, type check, Vite build and browser suite cannot be certified locally. `npm ci --offline` failed (uncached yocto-queue); registry DNS check failed (EAI_AGAIN). `npm run lint` could not find ESLint; `npm run typecheck` lacked vite/client declarations; `npm run build` could not find Vite. Local Node is 22.16.0 and the project requests 24.x.
- No live Supabase documents were read/modified, no production release or Vercel deployment was attempted. Actual named record status and dispatch/invoice acceptance remain unverified.

## Deploy and accept

Extract the changed-files patch at the existing Git repository root (where `src`, `tests` and `package.json` already exist); preserve `.env` and `.git`. Use Node.js 24. Run `npm ci` and `npm run verify` before pushing. No new SQL migration is needed for these frontend/payload fixes against the supplied schema; do not rerun previously successful invoice migrations.

In staging / after verified deployment: open the existing unapproved DC, use Fetch → Outward QC, select the correct passed QC for the same Sales Order, confirm replacement of the existing fetched lines if prompted, and click Fetch selected items. Review the customer, source reference, quantity, invoice due date and task target date. Save/submit for approval using the existing workflow. Approve and continue the existing dispatch → invoice path. Do not create another DC to fix the same draft. If no QC appears, inspect the real saved QC status, item details, permissions and filtering rather than bypassing them. For a route card, choose the master from the Operations dropdown; if it is empty, enter verified manual operations or populate its master in the existing master editor. No automatic production completion or QC pass is performed.
