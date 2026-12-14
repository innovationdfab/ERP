# FR69 — Follow-up voice input

Baseline: FR68. Only assistant voice orchestration and native recognizer recovery, assistant tests and this release note changed. No ERP business logic, permissions, database, API or deployment changes.

- When a question, numbered choice or ordinary assistant-owned confirmation is pending, retain the visible prompt through speech onset, interim input and incomplete capture. Show an awaiting-reply status after playback.
- For numbered-choice prompts, speak a short question without option-number examples that may be misidentified as playback echo. The original list, ordering, screen and authorization checks remain unchanged. The full list remains visible on screen.
- Restrict the shorter 900 ms interrupted-playback fragment guard to explicit navigation guidance replies only; existing eight-second echo guard remains for other commands and all assistant-owned confirmations. Acoustic echo and browser timing can still cause false detections; use headphones for initial testing.
- Reconnect immediately at playback completion/interruption if native recognition has ended; do not restart a live recognition session. Normal native retry delay reduced from 80 to 40 ms. Existing full-utterance and final-transcript requirements remain intact.
- If recognition reports incomplete speech during a pending question, request the reply again without consuming the pending question. Existing confirmation and authorization checks retained.

Verification: 666 unit tests pass, including four new follow-up and reconnection regression tests. Native module syntax and JSX transpilation verified. Full production build and lint unavailable (Vite/ESLint not installed here); typecheck blocked by unavailable Vite declarations. Live browser microphone, physical echo and end-to-end latency are not verified. Test in Chrome/Edge with your own microphone before deployment.

Installation: extract ERP-main, retain existing .env, use Node.js 24, run npm ci, npm run verify, npm run dev. No SQL or Supabase function deployment required.
