# FR52 — ERP assistant live queries and row controls

Baseline: FR51 complete project. Existing voice recognition, wake word, robot styling, history, SQL and business workflows are unchanged.

## Install
Extract separately, preserve your existing folder, copy your local environment configuration, use the project Node.js 24 version, and run `npm ci`. Deploy `erp-assistant-intent` to the existing Supabase project, then run `npm run dev`. No new SQL is required if FR34, FR35 and FR51 are already installed.

## Verify
- From Reports or another page: “Check any new enquiry is there today.” Expected: the authorized Sales Enquiries records filtered by saved document date in IST, all statuses. Undated records are excluded and disclosed; the answer is not an email arrival count.
- From the Route Card master register: “Click Edit” when exactly one row is editable. If multiple rows exist, specify “Edit row 2” or “Edit [exact reference] record”.
- On an authorized Route Card form: “Add Process”, “Set row 1 Process Name to Cutting”, “Set Cycle Time on row 1 to 20”. Verify the unsaved form before using Save as Draft.
- On a report: use Open, Generate Report and Read this page. Direct record queries are only offered for registered data sources; report computations and specialized pages still need their own adapters.

Existing permissions, exact record matching, current-screen checks and normal save/approval workflows remain enforced. No unrestricted computer control, bulk operations or administrative access is enabled. Actual microphone, ERP data, and authenticated operations require live testing. Browser fixture tests used representative HTML controls, not the live ERP database.

## Verification
536/536 Node repository tests passed. Syntax validation passed for the five changed runtime files. Chromium fixture passed for unique/ambiguous edit, exact row/reference, denied edit/delete, Add Process, targeted line-field entry, and invalid numeric value. Production build and lint unavailable (Vite and ESLint missing); typecheck blocked by missing Vite declarations. No database migration or live deployment performed here.
