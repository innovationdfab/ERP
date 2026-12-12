FR37 — Voice capture, playback and notification repair
Requires FR36 baseline. This patch changes only 4 existing assistant files, and adds a voice format helper and regression tests.
1. Extract this ZIP. Copy FR37-Voice-Fix.patch into your existing ERP project root.
2. From project root: git apply --check FR37-Voice-Fix.patch
3. If check succeeds: git apply FR37-Voice-Fix.patch
4. Deploy: supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx
5. npm run dev; hard refresh; allow microphone in browser; select working microphone and speaker in Windows.
6. Click robot, speak, pause briefly. Check the captured speech and reply. Click X on robot to stop. If speech fails, inspect displayed error. Cloud TTS requires existing valid ERP_ASSISTANT_TTS_MODEL secret and quota.
No SQL changes. Preserve .env and existing API secrets. Raw audio is not saved in history; transmitted to Gemini for speech recognition.
446/446 repository tests and 30/30 assistant tests passed using system TypeScript. Production build/lint/typecheck unavailable because project dependencies are missing. Real microphone and cloud speech unverified. Do not replace a newer local project with an older full ZIP. Patch is recommended.
