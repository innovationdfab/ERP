FR32 Follow-up UI and safe deletion — requires FR31 + Kabil Test Vendor patch and FR31 combined SQL.
1. Extract these files in the ERP root. Run git apply --check Follow-up-UI.patch.
2. If check succeeds, run ERP_VENDOR_FOLLOWUP_FR32.sql in Supabase SQL Editor. It adds two columns and a permission-checked RPC only. It is repeatable. Do not reset the database.
3. Run git apply Follow-up-UI.patch, then npm run dev.
4. Open Features > Follow-up, expand Kabil, schedule a future reminder and delete it using inline confirmation. Open history and test individual and bulk removal. Refresh to verify persistence. Actual communications remain disabled until agent configuration.
Deletion is logical: pending requests are cancelled, processing records cannot be deleted, historical records and lifetime counts remain available to the audit database. The existing list RPC returns retained records to authorized users; the UI hides deleted rows. This is not permanent erasure or storage reduction. Future scheduler must ignore deleted_at rows and atomically claim only eligible queued jobs.
Only vendor-followup.jsx, vendor-followup.css, vendor-followup-model.js and vendor-followup.test.js change. No HSN, mail review, navigation or transaction changes.
Tests: 416/416 repository tests passed with system TypeScript; 9/9 targeted. JSX syntax and forward/reverse patch checks passed. Full build/lint unavailable (Vite/ESLint missing); typecheck blocked by missing vite/client types. Live SQL and browser verification not performed.
