# FR62 — Conversation response contract and ERP question library

Based on the FR61 complete project. Only the assistant component, assistant Edge Function, assistant examples and their test harness have changed. The original speech-recognition file, ERP pages, data adapters, transaction flows and database migrations are unchanged.

## Installation

1. Extract the full FR62 ZIP into a separate directory. Open the outer `ERP-main` folder. Keep your current project and environment configuration backed up.
2. Copy the existing `.env` or `.env.local` configuration. Use Node.js 24.x as required by the project.
3. Run `npm ci`.
4. **Redeploy the assistant Edge Function** from the FR62 project: `supabase functions deploy erp-assistant-intent --no-verify-jwt --project-ref jcqddfmmckjqncdnaccx`.
5. Run `npm run dev`. Reload the application. No new SQL or API key is required if the existing FR59/FR61 database migrations and Gemini configuration are installed.

## Changes

- The provider prompt explicitly requires nonempty `text` for conversational replies, and includes representative JSON response shapes. The Edge Function and frontend normalize legacy chat fields (`answer`, `reply`, `message`). Long replies are bounded. A missing reply becomes a short clarification rather than an invalid conversational reply exception. A separately valid, authorized navigation offer can still be confirmed locally. Incomplete executable or malformed JSON is rejected, not executed.
- Four recent conversational turns are retained only in the active session. Failed responses and actual screen/record results are not added to this context. The context is cleared when the assistant closes. AI Assistant History remains removed. The normal request still contains the user's instruction and the bounded prior conversational context; no live row data is added to the provider request by this update.
- `FR62-QUESTION-BANK.md` documents 2,616 generated question examples from 187 configured destinations and 30 menu groups, including 75 statically registered readable pages and 58 configured transaction forms. The runtime builds a permission-scoped example library and supplies up to eight relevant examples for each unresolved AI request. This is example-based grounding, not fine-tuning of Gemini model weights.
- When an accessible report is not a direct record source, the assistant may offer to open the actual screen rather than fabricate a result. Existing permissions, edit validation, confirmation checks and exact record matching remain enforced.

## Verification

- `npm test`: 623/623 passed, including eight new FR62 tests and mocked Edge Function/component tests.
- `npm run build`: blocked, Vite not installed in this environment.
- `npm run lint`: blocked, ESLint not installed in this environment.
- `npm run typecheck`: blocked by missing `vite/client` declarations and `ImportMeta.env` typing.
- Live Chrome microphone, actual Gemini/Supabase responses, authenticated ERP workflows and production build have not been verified. The confirmed code-level validation gap can explain the reported error; no live failing provider response was captured. No claim of perfect recognition or universal command coverage is made.

## Review the question bank

After dependencies are installed, `node scripts/generate-assistant-question-bank.mjs` regenerates the offline document using the project's menu, transaction and report definitions. It does not read the live database, use API quota, or change any business records.
