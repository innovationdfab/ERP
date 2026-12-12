# DFAB OneERP FR55 — manual assistant, search, pagination and close

## Installation
Extract the complete archive into a new folder. Keep the existing project as a backup. Copy only your existing environment configuration into the outer ERP-main directory. From ERP-main, use the project's supported Node.js version (24.x), run `npm ci`, then `npm run dev`. Do not overwrite your working directory with intermediate patch packages.

No Edge Function redeployment or database migration is required for the new local commands if the FR54 backend and prior migrations are already installed. `ERP_AI_ASSISTANT_FR55.sql` is optional: it updates only the FR51 reference-knowledge entry describing the microphone, removing outdated standby instructions. It does not alter business records, permissions or assistant history.

## Changes
- No automatic microphone startup or wake-word standby. Click the existing robot; it says Hello boss. Say OK bye (or Stop listening), or click it again, to stop microphone capture and playback.
- Next page, Previous page, Page 2, Go to page three, and similar explicit page commands drive the existing visible table pagination. Numbered controls are used directly; Previous/Next-only pagers can advance stepwise with state verification (at most 20 steps per command). Ambiguous multi-table pagination asks the user to select the intended table; unavailable pages are not invented.
- Search ABB India, Search for ABB India, Type ABB India in search box and Clear search use the actual search field and its existing input events. A page without a search field can open the existing permission-filtered global search. Search everywhere for ABB explicitly opens the global search. Open an exact result by name/reference; Close search dismisses the global search. Public web search remains a separate confirmed command.
- Close, Click close button, Close Fetch, Back to register, Back to inbox, Close chat and exact menu closing use existing controls. When there is no native close control, explicit Close page can return to the previous accessible page or Home after confirmation; form-discard safeguards remain in place.
- No fuzzy transcript rewriting was added. Existing voice engine, ERP knowledge, transaction logic, permission checks and private history remain intact. Only assistant-related runtime code and small existing shell/pager integration points changed.

## Verification
- 560 repository tests passed (Node.js test runner; local TypeScript module made available).
- Representative Chromium DOM fixture passed: native search events, permission denial, numbered and Previous/Next pagination, bounds, document Back, modal close cancellation/confirmation, Fetch close.
- Changed JS/JSX source syntax checked using TypeScript transpilation.
- Full production build and lint blocked by missing Vite/ESLint; typecheck blocked by missing vite/client declarations. Live authenticated ERP and microphone testing not performed. Browser recognition and API latency remain dependent on the user's environment; this is not unrestricted computer automation.
