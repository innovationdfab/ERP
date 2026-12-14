# FR68 — Voice interruption and response latency

Baseline: FR67 Voice and Active Screen Assistant. Changes limited to the assistant's native speech recognition and playback plus regression tests and this note. No SQL, API credentials, Supabase deployment, navigation or business workflow changes.

- Added local-only optional microphone activity monitor with echo cancellation and noise suppression. Five consecutive 25 ms samples over the adaptive threshold stop playback without waiting for a transcript. The monitor never records, uploads or executes commands; native recognition remains authoritative. If the extra microphone stream or AudioContext is unavailable, native speech-start and interim callbacks still interrupt. Background noise or acoustic echo can cause a false stop; actual behaviour depends on browser and audio hardware. The monitor stops with the assistant and releases the stream, including if permission resolves late.
- Kept recognition active during playback. Added result-onset fallback when the native speech-start event is missing. Old playback callbacks remain invalidated and pending confirmations are preserved.
- Reduced completed-utterance debounce from 650 ms to 450 ms; missing speech-end fallback from 1500 ms to 1000 ms. Interim fragments still block execution, and incomplete utterances are not submitted. Shorter pauses may need tuning for slower speech.
- Prefer local English synthesis where available, slightly increased speech rate (1.08), shortened native TTS startup fallback to 1200 ms. Cloud intent processing/network latency is unchanged.
- Preserve active-tab microphone privacy: closing the assistant or hiding the page stops capture.

Verification: 662 unit tests passed (4 new regression tests), syntax check and JSX transpilation passed. Full lint/build unavailable because eslint/Vite are not installed in the execution environment; typecheck attempted and blocked by missing vite/client declarations. Browser microphone, physical echo rejection, and end-to-end latency must be tested on the target Windows device. No measured live timing guarantee.

Installation: extract ERP-main, preserve existing local .env, use Node.js 24, npm ci, npm run verify, npm run dev. Test speaking over an answer, repeated interruptions, a long pause, and active-page row selection before production deployment.
