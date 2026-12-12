DFAB OneERP FR43 - Voice recognition and automatic speech-end update
====================================================================
BASELINE: FR42 assistant-only update. This is NOT a full ERP project.
Use the checked installer, which stops if conflicting source changes are
found and backs up the existing changed files. Updated-Files includes exact
updated source copies and related tests. Do not overwrite unrelated files.

INSTALL (PowerShell opened inside the extracted FR43 ZIP):
powershell -ExecutionPolicy Bypass -File .\Apply-FR43.ps1 -ProjectRoot "D:\DFAB PROJECT\ERP\dfab-erp-home"

MANDATORY DEPLOYMENT after installation:
cd "D:\DFAB PROJECT\ERP\dfab-erp-home"
supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
npm run dev
Hard-refresh localhost (Ctrl+Shift+R). Click the robot and speak normally.
The indicator must show FR43. Keep your existing Gemini API key and model.
No SQL or new API key required. Stop the old Vite process with Ctrl+C first.

CHANGES
- Adaptive microphone speech detection with about 700 ms silence endpoint.
  Audio starts recording on activation and is submitted only after detected
  speech ends; the fixed eight-second upload window is no longer used in
  the ERP UI. Idle recordings rotate locally and are never uploaded.
- Independent stereo-channel analysis, short background calibration,
  pre-roll and bounded normalization of quiet speech. The detector is
  energy-based; very noisy rooms or weak signals can still affect it.
- Dedicated authenticated FR43 speech endpoint; FR42 wire compatibility
  remains. No ERP record values are sent with transcription audio.
- Clear provider timeout, network, HTTP, malformed output and incomplete
  transcription diagnostics instead of the previous generic error.
- Fresh listening after transient failures, up to a bounded consecutive
  error limit. No automatic re-execution or resubmission of a failed clip.
- Existing text chat, action planner, ERP permissions, write validation,
  history, user isolation, voice playback, robot UI and X control retained.
- Optional server-only ERP_ASSISTANT_STT_MODEL secret selects a different
  compatible Gemini audio model; defaults to the existing assistant model.
  No change to the current secrets is required.
- Long uninterrupted speech is capped at 16 seconds and rejected rather
  than executing a clipped command. Speak in shorter complete instructions.

EXPECTED: Speech ends -> about 700 ms silence -> audio submission -> actual
recognized question appears -> existing ERP action/answer -> spoken reply.
The 700 ms is the local silence detection target, not guaranteed cloud
response time. Gemini/Supabase latency and quota still apply. The recorder
pauses during processing and spoken replies to avoid recognizing its own
voice; mid-answer interruption is not supported in this recording mode.

VERIFICATION
- 485 repository tests passed; 69 assistant tests including 16 FR43 tests.
- Three runtime files changed, two existing assistant tests updated, one
  assistant test file added. 440 FR42 baseline files byte-for-byte unchanged.
- Source syntax validation, FR42 patch apply and reverse checks passed.
- Production build/lint/typecheck blocked by missing Vite/ESLint dependencies.
- Windows installer, live Gemini credentials and real microphone input on
  the user's computer were not available for live verification. The exact
  upstream cause of the earlier generic error has not been confirmed.

IF VOICE STILL FAILS: verify the FR43 deployment and hard-refresh. The new
error includes the failure stage, e.g. VOICE_PROVIDER_TIMEOUT or Gemini HTTP
status. Do not expose your API key in screenshots or logs.
