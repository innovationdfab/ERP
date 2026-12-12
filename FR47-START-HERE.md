# FR47 — Normal DFAB AI Assistant

This is a complete source project reconstructed from the FR41 full archive and the FR42–FR46 update packages. It does not require any previous patch installer. Use a separate folder for validation. Do not overwrite your existing Git checkout, `.env`, or live database. Local changes outside the supplied archives cannot be verified here.

## Run on Windows

1. Stop the old Vite terminal with Ctrl+C. Extract this ZIP to a separate folder and open PowerShell inside `ERP-main` (the folder containing `package.json`).
2. Copy your existing frontend `.env` (or `.env.local`, if that is what you use) into this folder. Keep secret keys server-side. Do not copy old `Updated-Files`, patch files, or installer scripts.
3. Use Node.js 24.x, as required by the existing project manifest. Run `npm ci`.
4. The previous FR44 deployment is not sufficient for this frontend's protocol. Deploy the included function from the extracted project directory:

   ```powershell
   supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
   ```

   The Edge Function performs its own bearer-token authentication and organization checks. Keep the existing GEMINI_API_KEY, ERP_ASSISTANT_GEMINI_MODEL and optional TTS configuration. No new secrets required. The existing FR34 and FR35 SQL migrations must already be installed. Do not rerun unrelated database migrations. There is no new SQL in FR47. Deployment affects the shared assistant endpoint; coordinate testing with other employees using it. Old supported protocol numbers remain available for compatibility.
5. Run `npm run dev`; open http://localhost:5173. Click DFAB Assistant. Text chat is immediately available. Click Microphone and allow access, then wait for Listening. Speak normally and pause. The automatic end-of-speech target is 450 ms. If automatic detection misses your speech, click Send recording; it sends the captured audio without waiting for detection. Stop mic or the panel's X releases the microphone and cancels further processing/playback; an already-dispatched operation may have completed. Voice on/off controls spoken output. No background wake listening is enabled.
6. Test with a non-production transaction first: Good morning; Open purchse oder; Read this page; Open ABB company row (when a unique visible match exists); Open notifications; Open pending tasks; Select third row; Edit this; Set an allowed field; Save as draft; Print. Save/approval safeguards still apply. Never test approvals on real transactions without explicit authorization.

## Scope and limitations

The normal chat panel replaces the wake-word UI and retains the existing supported page navigation, visible screen reads, uniquely identifiable named record selection, transaction/master field controls, print, dropdowns, notifications, pending tasks and private compressed history. The interface keeps up to 50 recent completed turns in session memory; stored history is under the original AI Assistant History page and remains login-scoped. The existing recorder implementation is retained with an explicit manual submission fallback. Raw recordings are sent to the existing authenticated transcription service, not saved in ERP history. Legacy helper exports remain for compatibility and their regression coverage; they are not activated by the new panel. Voice capture is intentionally paused during command interpretation and spoken replies to avoid self-recognition. There is no wake-word standby or mid-answer voice interruption in this release. Multilingual recognition and spoken replies depend on the configured Gemini model, API quota and supported browser/cloud voices. Response time depends on transcription, interpretation, and playback latency; 450 ms is a speech-end target, not an end-to-end guarantee. Unsupported or ambiguous controls may require manual operation; no arbitrary browser control or permission bypass is included.

## Verification

- Full repository suite: 510 passed, 0 failed (Node 22 in the isolated test environment, with the available TypeScript dependency).
- Assistant suite: 94 tests included in the full run; new component lifecycle tests use injected React hooks, mocked browser audio and backend responses, and the real local planner. They do not establish live browser compatibility.
- Syntax parsing passed for modified and integrated runtime sources.
- Build and lint not completed: Vite and ESLint packages are unavailable in the isolated environment. Project typecheck is blocked by the missing Vite client definitions. Run `npm run build`, `npm run lint`, `npm run typecheck` and `npm test` on your installed Windows checkout.
- Live microphone, Gemini, Supabase and real ERP UI tests remain outstanding. No claims of a fully verified production deployment.
- File comparison with the reconstructed FR46 baseline: 438 files identical, 3 runtime files changed, 8 existing assistant test files changed, one new test, this guide added. No existing files deleted.
