# FR67 — voice capture and active-screen assistant

Baseline: supplied DFAB-OneERP-FR66-Exact-Menu-Choice-Assistant ZIP. This is a full source folder. Existing business modules, styles, SQL, environment examples, dependency manifest, lockfile and backend functions are preserved. No database migration or new API key is required.

## Changes
- `src/erp-assistant-english.js`: the production assistant now assembles cumulative finalized speech segments, shows the combined interim transcript, and dispatches once following a 650 ms quiet boundary. A final-only result with a missing speech-end event has a 1.5 s fallback. Pending interim text is never executed; incomplete recognition is discarded with an explicit retry message. Start/idle/final/network watchdogs recover the native speech session; stopping discards queued text.
- `src/erp-assistant.jsx`: explicit row/result memory remains in place. Current-screen controls take priority over menu lookup. Unqualified click/select actions remain on the current page; explicitly expanded menus and explicit module/page navigation remain available. A follow-up arriving before the requested route has mounted waits for the destination rather than acting on the previous page. A stale “open it” does not silently reopen a previous page. View-only section/focus actions avoid unnecessary full data refresh; existing business-write permission checks, confirmations, and refreshes are retained.
- `src/erp-assistant-control.js`: accepts item/line number vocabulary; preserves the existing result-list choice semantics. A document's visible items are not confused with an earlier list of module choices. Unsupported item/record operations are rejected instead of selecting an unrelated register row.
- `tests/erp-assistant-fr67.test.js` and appended cases in `tests/erp-assistant-fr47.test.js`: regression coverage for split speech, incomplete speech, missing speech-end, reconnection, cancellation and scoped navigation.

## Validation
- Project unit suite: 658 passed, zero failed (includes 242 assistant tests).
- Changed JS syntax checks and JSX transpilation: passed.
- Test environment: Node 22.16.0 and preinstalled TypeScript 5.8.3; project requires Node 24.x and TypeScript 5.9.3. Locked npm dependencies were unavailable in the environment (`npm ci --offline`: ENOTCACHED; online install did not finish within the allowed execution window). Typecheck could not resolve `vite/client`; lint and build are not verified. Real microphone, speech service, authenticated ERP and production browser workflows were not tested here. Native browser recognition still depends on the browser speech service and microphone quality; no guarantee of perfect transcription or arbitrary DOM control is made.

## Run locally
1. Extract the ZIP to a separate test folder. Retain the existing local `.env` securely (not included in this archive). Use Node 24.
2. Open PowerShell inside the extracted `ERP-main` folder and run `npm ci`, `npm run verify`, then `npm run dev`. Do not deploy until the full verification succeeds.
3. In Chrome or Edge allow microphone permissions. Test “Open Purchase Orders”, “Click third row”, “Open Items”, “Select [exact visible option]”, “Scroll down”, “Go back”, and “Open Sales Orders page”. Test a natural pause mid-command, interruption while speaking, and another instruction after 30 seconds of silence. Verify all actual page actions and transcript accuracy. A supported visible control or unique row is required. No cross-page guessing or arbitrary hidden actions are enabled.
4. Confirm existing permissions, transaction forms and data persist as before. No Supabase function redeployment is needed for this frontend-only patch.
