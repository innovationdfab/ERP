# DFAB OneERP FR35 — Voice-first assistant

## Baseline / update safety
FR35 is built on the supplied FR34 full ZIP. All existing files outside the scoped assistant implementation and three minimal transaction/navigation adapters remain byte-for-byte unchanged. The old HSN update and Sarvam telephone integration are not included in that FR34 baseline. Your local project may have newer changes; do NOT replace your working project wholesale. Use the separately supplied FR35 assistant-only update folder and its preflight installer, or merge only the listed files. The installer accepts original FR34 files and the exact previously supplied Gemini diagnostic change. It stops on unexpected differences before copying anything. Existing environment variables, Git repository, other modules and database records are not overwritten. The full archive may instead be extracted to a separate test folder; copy your existing private environment configuration there if desired.

## Mandatory SQL and Edge Function deployment
1. Stop the local Vite server and back up/commit your existing project. Apply the scoped source update.
2. In the EXISTING DFAB Supabase SQL Editor, run the complete `ERP_AI_ASSISTANT_FR35.sql`. FR34's `ERP_AI_ASSISTANT_FR34.sql` must already be installed. This migration only adds a permission-checked Delete All RPC for assistant history. It does not reset or change business data.
3. Keep existing Supabase Edge Function secrets `GEMINI_API_KEY` and `ERP_ASSISTANT_GEMINI_MODEL=gemini-3.5-flash-lite` (or another account-supported audio-capable model). Keep existing origin settings. The previously fixed provider error diagnostics are preserved.
4. Optional: to enable natural cloud speech for languages without installed browser voices, set `ERP_ASSISTANT_TTS_MODEL=gemini-3.8-flash-lite-tts` in Supabase Edge Function Secrets. This uses the same Gemini key, consumes the existing assistant rate limit and may incur usage charges depending on your plan. Without this secret, matching local browser voices still work and unsupported voices display a clear warning. No Sarvam subscription or telephone service is required. Do not put keys into frontend variables.
5. From the existing project directory:

```powershell
supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
npm run dev
```

The Edge Function verifies the authenticated user, active organization and ERP.VIEW rate-limit RPC internally. Deploy only this function. If your project reference differs, use the correct existing reference. Do not change the authentication configuration of any other functions.

## Voice-first interaction
Click the floating AI Assistant to grant microphone permission and begin listening; a small notification shows microphone status, detected language, recognized words, and latest reply. No large chat drawer opens. The separate Type button lets you type a question without enabling the microphone. When a spoken utterance ends, its WAV clip (maximum approximately 19 seconds) is sent to the existing Edge Function for language detection, transcription and intent. The microphone remains active while a reply plays; sustained new speech stops the previous reply and starts another turn. The Interrupt/listen button provides explicit interruption; Stop mic/close/tab visibility change/logout stop microphone capture and playback. Use a headset for best acoustic echo cancellation, particularly in a noisy factory. The browser VAD is not a streaming speech-to-speech service and cannot guarantee perfect echo cancellation or instantaneous transcription. Speak clearly in one utterance at a time. The recognized question appears in the notification, can be edited and resubmitted. Browser voices vary by device. Optional Gemini cloud speech covers additional supported languages, subject to provider availability. A matching language is used when available; text remains visible on playback failure.

## ERP access and data entry
Use `Good morning`, `Open my inbox`, `Navigate to Dashboard`, `How many sales enquiries came today?`, `Show my pending tasks`, `Open Purchase Orders`, `Find PO/26/0145`, or `What is the status of PO/26/0145?`. Greetings and supported English commands use local deterministic logic. Counts use real authorized data and the existing date/status definitions; no invented results. For record details, use an exact reference; available fields and the first eight product lines are shown. Supported transaction/master registers can be queried; product-code/description search is supported for process registers. All authorized menu routes can be opened, but specialized calculations and report-specific filters are not universally implemented.

For data entry, try `Prepare a new Purchase Order draft for [exact existing vendor name] with product [exact ERP product code], quantity 10, rate 150, and Order Remarks [your text]`. The assistant validates the page's create/view permission, exact saved party/product identity, allowed header fields, dates and quantities. It offers Review draft, then asks whether you want to leave the current page; the existing ERP document editor opens with the unsaved draft and normal workflow defaults. Review all details (including unit price, tax, dates, references and assignment) and use the existing Save button. No numbers are allocated or ERP records saved by the assistant itself. The existing editor handles validation, authorization, conflicts, approvals and posting. Unsupported forms, editing existing business records, automatic save, approvals, deletions, messages and unrestricted database/DOM control are not implemented. No direct SQL generation or arbitrary command execution is enabled.

## Private history
Features > AI Assistant History contains the logged-in user's question/transcript, reply, language, source, action, session identifier, timestamps, references, draft instructions and status. GZIP compressed UTF-8 JSON is stored in the existing FR34 bytea history table. Raw microphone audio is not stored in this database. Individual Delete and Delete All use separate server-side, organization-and-user-scoped RPCs. Delete All permanently removes the currently saved entries for the current account, including those outside the loaded page. New conversations can create new entries. No other login's history or ERP transaction data is deleted. History contents are compressed, not encrypted. Conversations can contain business information, and previous responses remain in history until deleted. Raw speech and the question are processed externally by Gemini; translations and optional cloud speech send the generated reply text. Obtain company approval for external AI use, keep API keys private, and note the provider's data-use and quota policies. The existing 100 requests/day/user limit counts interpretation, translation and cloud voice requests separately; browser synthesis itself uses no Gemini requests.

## Acceptance checks on localhost
- Start mic, ask an English question, confirm the notification and reply. Repeat Tamil/Kannada/Hindi or other supported languages without choosing a dropdown. Verify correct transcript before relying on the answer. Try typed greetings, typed commands and navigation.
- Interrupt a spoken answer with a new question; verify the old response stops and the new question is handled. Test explicit interrupt, Stop mic, tab change and logout. Test browser voice availability and optional cloud TTS with the existing API key.
- Compare live enquiry count and task count with the current registers. Navigate to authorized pages and test a restricted account. Confirm unauthorized queries and draft requests fail.
- Prepare a draft with known test master names and positive quantities. Verify the draft opens without any database write. Save only after review; check ordinary form validation.
- Verify the history persists after refresh, individual Delete and Delete All remove only the logged-in user's entries, and another account cannot read them. Use a separate test login to validate isolation.
- Run `npm run verify` locally with Node 24 and installed dependencies. Existing dependency vulnerability warnings and Node 22 engine mismatch from your earlier terminal are separate issues; do not run npm audit fix automatically against the production project. Test Follow-up, Mail Review and existing transaction paths.

## Verification / limits
All 435 repository unit/regression tests passed, including 19 FR34/FR35 assistant tests. Source parsing passed for changed JSX/JS/TS files. The complete production build, ESLint and type checking were attempted but blocked by unavailable Vite/ESLint dependencies and Vite types in the execution environment. Live Supabase SQL, Gemini audio/TTS, microphone, actual browser playback and form handoff were not executed against your account. Validate these in staging before production. This is not a claim of unrestricted full ERP control or guaranteed support for every question or language.

## Changed files
- `src/erp-assistant.jsx`, `src/erp-assistant.css`, `src/erp-assistant-model.js`
- `src/erp-assistant-voice.js`, `src/erp-assistant-draft.js`
- `src/main.jsx` — only assistant callbacks, record search detail, draft adapter, user/org history key
- `src/process-store.js`, `src/process-workspace.jsx` — guarded unsaved draft handoff only
- `supabase/functions/erp-assistant-intent/index.ts`
- `tests/erp-assistant-fr35.test.js`
- `ERP_AI_ASSISTANT_FR35.sql` and this setup guide.

Rollback by restoring just the source files from your FR35 installer backup; redeploy the old assistant Edge Function if required. The additive Delete All RPC may remain installed without affecting previous ERP functionality. No destructive database rollback is required.
