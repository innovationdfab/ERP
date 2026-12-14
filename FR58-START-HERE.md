# DFAB OneERP FR58 — Search-first assistant

This complete project is based on the supplied FR57 archive. FR58 changes only the assistant resolver, its current-screen adapter, and assistant tests. Voice capture, wake-up disabled/manual activation, backend, schema, history, permission system, and unrelated ERP modules are unchanged.

## Setup
1. Extract into a **new** folder. Use the outer `ERP-main` directory (the one containing `package.json` and `src/`). Keep your existing working folder as a backup.
2. Copy your existing `.env` / `.env.local` into that directory. Do not share or commit credentials.
3. Use Node.js 24.x, then run `npm ci`, `npm run dev`.
4. Refresh your browser. No new SQL or backend deployment is required if your FR56/FR57 assistant backend is already deployed. If it is not deployed, deploy the included existing Edge Function with the same project and secrets as before.
5. Click the robot to start voice mode; it greets you with “Hello boss”. Alt+T opens text chat when the robot is focused. Say “OK bye” to stop.

## Search-first behaviour
- Existing deterministic commands (e.g. pagination, search fields, tabs, Fetch, print, editing and approvals) still use their current validated handlers.
- Unresolved open/find/read requests first check eligible visible controls and records, then the permission-filtered catalog and readable ERP record sources, plus the existing local global index. No direct storage or unapproved selectors are introduced.
- A unique exact record or destination can be opened. Partial or multiple matches appear as a numbered list; say `Open result 2` or `Read the second result`. The list expires after two minutes or screen/session change; records are checked again before opening.
- Examples: `Open ABB`, `Open ABB company row`, `Open purchase order PO/26/01`, `Find ABB in Purchase Orders`, `Open company named ABB`, `Open result 2`, `Click the pencil icon`.
- The model interprets unresolved requests after local search. Suggested page names not explicitly spoken require confirmation; fuzzy suggestions do not change the original transcript. Unknown or unsafe targets are never guessed into write actions.
- If a master record cannot be directly opened by the existing controls, the assistant opens its register and applies its search filter where supported. It does not claim that the editor opened unless the relevant handler succeeds. Transaction openings are checked against the mounted document reference.
- The search does not cover records that have no existing authorized read/search adapter; it does not bypass ERP roles, confidential pages, validation or confirmations. Failed data sources and ambiguous targets can still require a specific clarification.

## Verification (local, isolated test environment)
- `npm test`: 585 passed, 0 failed (includes 15 new FR58 tests).
- Changed JS syntax checks and JSX transpilation: passed.
- `npm run build`: blocked; Vite executable unavailable.
- `npm run lint`: blocked; ESLint executable unavailable.
- `npm run typecheck`: blocked; Vite client type declarations unavailable.
- Live microphone, authenticated database actions, and the actual production browser build have not been verified. Regression tests include actual assistant component routing with mocked data and browser lifecycle; they are not live ERP end-to-end verification.

Keep the prior FR57 folder until you have tested the new ZIP with your own authorized test records. This project is based on the supplied FR57 package; unshared local modifications are not included.
