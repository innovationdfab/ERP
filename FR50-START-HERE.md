# FR50 — English-only native speech

Use Chrome or Edge. Click the robot, speak English, and the browser shows interim recognized text; final recognition automatically enters the existing ERP planner. There is no separate Gemini audio upload/transcription or fixed recording window in this UI. Browser recognition may itself use a remote speech service. The previous backend audio modes are retained for compatibility with older deployed clients; this frontend does not call them. Spoken output uses the existing English browser voice and configured TTS fallback. Click robot to stop. Say Open chat or Close chat; Alt+T opens typing if speech fails.

Copy existing environment configuration into the extracted project; run npm ci. Redeploy erp-assistant-intent to apply the English-only response prompt. Run npm run dev. No SQL changes. Do not overwrite unverified local project edits; keep the old folder as backup.

Verification: 524 repository tests passed (including mocked browser recognition lifecycle, not real microphone/service). Build and lint blocked by missing Vite/ESLint, typecheck blocked by missing vite/client. Live microphone and authenticated ERP actions not verified. No claim of zero-latency recognition or unrestricted screen access.
