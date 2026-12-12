# DFAB OneERP FR48 — compact voice assistant + ERP knowledge

This is a complete project based on the supplied FR47 ZIP. It does not depend on applying FR45/FR46 patches. Use the outer `ERP-main` directory (the one containing `package.json`, `src` and `supabase`). Keep your working FR47 directory as a backup.

## Setup

1. Extract into a new directory. Copy your existing environment configuration (`.env`/`.env.local`, as applicable) from the working project. Do not copy or publish secrets elsewhere.
2. Use Node.js 24.x, as specified by the existing project, and run `npm ci`.
3. From the outer `ERP-main`, run `supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx` to enable the knowledge-aware planner. Authentication and authorization are retained inside the Edge Function. The voice protocol and configured model secrets are unchanged.
4. Run `npm run dev` and use the localhost URL. If an older Vite server is running, stop it first. Refresh the browser.

Existing FR34/FR35 database migrations remain required; no new SQL is introduced.

## Assistant

Click the animated robot to start the same FR47 microphone recorder. The compact notification displays the recognized instruction and response. Click the robot again or X to stop the conversation. The small Chat button opens typing without enabling the microphone. Open chat/Hide chat, Voice on/off, and Send recording are available as practical fallbacks. No wake-word standby or background recording is enabled.

The assistant builds a read-only knowledge index from the actual permission-filtered menu tree, transaction schemas, Fetch relationships, SOP flow definitions, and report layouts. It also uses supported live screen labels and registered transaction sections. Configured relationships are not a substitute for checking the current document and its actual status. No model fine-tuning was performed.

Try:
- Where is Product List?
- Explain the full ERP workflow.
- What fields does Purchase Orders have?
- What can I fetch into Sales Quotations?
- What comes next after Sales Enquiries?
- What are the tabs on this page?
- Open purchse oder.
- Open ABB company row. (on a register displaying an unambiguous matching record)
- How many Purchase Orders for ABB today?
- What is Pending Payables?

The knowledge index contains route and schema metadata only. Existing permissions, confirmation, exact record matching and validated transaction handlers remain in effect. Administrative/security controls and unsupported controls are not automated. For a read query that cannot be verified using supported data paths, open the relevant screen and inspect the actual report or register. Answers are not guaranteed to be universally correct.

## Verification

- 518/518 repository tests passed (102 assistant tests), using Node 22.16.0 and the locally available TypeScript compiler; Node 24 runtime verification remains pending.
- Changed JSX and Edge Function syntax checked using TypeScript transpilation.
- Production build and lint blocked because Vite and ESLint dependencies are unavailable in the packaging environment. Typecheck blocked by missing `vite/client` definitions.
- Actual microphone input, cloud speech, authenticated browser actions and deployment are not live-tested in this environment. Test these using your known working FR47 setup before replacing or deploying production.
