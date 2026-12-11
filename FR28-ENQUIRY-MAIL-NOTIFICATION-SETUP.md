# FR28 — Smart Assignment, Notifications and Enquiry Mail

Baseline: FR27 Employee Pending Inbox. Preserve your working `.env`, Git repository and any independent local changes. No real ERP business records or mailbox messages are created by installing this release.

## 1. Database (required for the new P and bell)

Back up the database and validate in a staging project first. If FR27's `erp_pending_task_snapshot_fr27(boolean,text)` is missing, install `supabase/migrations/20261211_fr27_employee_pending_tasks.sql` (use the actual FR27 setup migration supplied with your FR27 release). Run `supabase/migrations/20261211_fr28_notification_events.sql` next. Its last SELECT checks the new reader, mark-read function, event trigger and denial of direct client table reads. All four should be true. No existing document values or statuses are rewritten. New notifications are recorded for subsequent saved assignment/status changes; old tasks can already appear in P, but old alert history is not fabricated. The event trigger is fail-open to protect existing transactions: investigate FR28 warnings in database logs if notification recording fails. SQL was reviewed and tested by source assertions only, not executed on a live or staging PostgreSQL instance here.

## 2. Mailbox preparation (required for incoming email)

The existing SMTP sender is independent of this feature. Incoming email uses the Zoho Mail read API. Use a dedicated sales enquiry mailbox folder; configure a filter in Zoho Mail to place RFQ, enquiry, drawing and quotation requests in it. Only that folder is exposed, not every employee's inbox. Obtain an OAuth client and refresh token with `ZohoMail.messages.READ`. For initial discovery of account/folder IDs, the corresponding read scopes (`ZohoMail.accounts.READ`, `ZohoMail.folders.READ`) may be required. Follow the Zoho Mail API and Accounts OAuth documentation for your account's data centre. Do not grant send or delete access.

Store these secrets in Supabase Edge Functions > Secrets (not in Vite `.env`, source code or Git):

| Secret | Value |
|---|---|
| ZOHO_ENQUIRY_ORG_ID | Your actual ERP organization UUID (from public.erp_organizations) |
| ZOHO_ENQUIRY_ACCOUNT_ID | Zoho numeric account ID |
| ZOHO_ENQUIRY_FOLDER_ID | Zoho numeric enquiry folder ID |
| ZOHO_ENQUIRY_CLIENT_ID | OAuth client ID |
| ZOHO_ENQUIRY_CLIENT_SECRET | OAuth client secret |
| ZOHO_ENQUIRY_REFRESH_TOKEN | Read-authorized refresh token |
| ZOHO_ENQUIRY_REGION | `in` for a Zoho India data centre, or the actual account's supported region |
| ERP_ALLOWED_ORIGINS | Existing approved frontend origins, comma-separated; defaults include production ERP and localhost:5173 |

Use the correct organization ID (read-only: `SELECT id FROM public.erp_organizations;` in SQL Editor). Do not share credentials in chat. Official documentation: https://www.zoho.com/mail/help/api/ and https://www.zoho.com/accounts/protocol/oauth.html .

From the project root, deploy only the new function using the Supabase CLI (authenticate as an authorized project owner):

```powershell
npx supabase functions deploy erp-enquiry-mail --project-ref jcqddfmmckjqncdnaccx
```

The function checks authenticated user identity, organization, and Sales Enquiry view/create rights, uses an allowlisted Zoho host and configured folder, and returns plain text only. It cannot send, delete, or move messages. The browser never receives OAuth secrets. Mail list is paged 20 items per request, loaded on opening or Refresh (not background polling). Attachment names are displayed when available. Attachment content is not downloaded, analyzed or uploaded. Body extraction is rule-based, not a paid AI service; unsupported formats need manual editing. Missing quantities, prospect names and drawing details are not guessed.

## 3. Apply the project update

Extract the changed-files patch into your FR27 project root. Do not overwrite independently changed files without comparing. Use Node.js 24 as required by the project.

```powershell
npm ci
npm run verify
npm run dev
```

After all local verification and staging acceptance checks pass, review `git diff`, commit only intended files and push to the deployment branch. Do not re-run earlier invoice SQL corrections.

## 4. Acceptance tests before deployment

- Using two enabled employee logins with applicable module rights, save a real or explicitly flagged QA assignment. Use non-production test fixtures in staging. Verify that the receiver's P count changes within the next refresh (nominal 60 seconds while visible), and the bell receives a new event for a non-archived, non-test business record. Test records are hidden by the existing isolation policy. Use staging-only ordinary records to verify actual notifications. Read the bell event; P must remain unchanged. Reassign/complete the applicable task; verify P updates. Test approval/rejection and overdue events. Verify disabled accounts are not selectable, and recipients without module view rights cannot open or read the document's alert. Verify database warning logs and CPU overhead.
- Use a dedicated staging enquiry folder with a known RFQ (e.g. two labelled item blocks). Open Features > Enquiry Mail, open the message, verify extracted fields, edit missing data and Apply. Verify no document number was allocated before the actual Sales Enquiries page appears. Cancel and verify no record saved. Repeat, confirm and save draft; reopen it and verify the fields. Open the same email again and verify the existing enquiry opens instead of creating a duplicate. Submit/release through the existing workflow separately.
- Verify page navigation, profile menu, all three header icon sizes, mobile layout and previous dispatch, invoice, GRN and printing behavior. Mail integration must be tested with the actual Zoho account before go-live.

## 5. Verification in the supplied source

401/401 Node unit and integration-fixture tests passed, including 9 new FR28 tests and updated existing assertion for verified assignment validation. New tests exercise multi-item text extraction, one-shot handoff, actual numbered save with mocked database, duplicate protection, authorization/directory logic and static migration/API safeguards. JS/JSX and Edge TypeScript syntax transpilation passed. The project's configured TypeScript command passed with a temporary Vite type declaration. Full lint and Vite production build could not run because local project dependencies were unavailable (eslint and vite not installed). Live mail, SQL execution and full browser acceptance are not verified. No live data, secrets or accounts were modified.
