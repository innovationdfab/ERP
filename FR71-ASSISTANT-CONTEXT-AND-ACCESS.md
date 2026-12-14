# FR71 — Context-aware ERP assistant and authorized master queries

Baseline: FR70 Live Microphone Debug. This is a frontend-only update. Retain the existing `.env` and the existing deployed backend. No SQL or new secrets are required.

## Changes
- Remove the microphone debugging button/panel from the assistant. The existing debug emitter remains disabled and does not accumulate logs. Existing recognition, interruption, retry, and echo-filter settings are unchanged.
- Resolve uniquely named pending choices against their exact saved references, menu labels and paths. A page name is never interpreted as a record merely because that record belongs to the page.
- When a transaction document is already open, a numbered product-line request focuses its visible product-code field rather than trying to open a register record. Open Items > Products first. This only moves focus; it does not check a checkbox or edit the line. Current row reading includes visible form values with sensitive fields excluded.
- Resolve explicit current-register counts, lists, totals, and simple date/status filters locally. Read the actual authorized register after refresh. Preserve numbered choices only when the screen and references can be verified.
- Answer permission-scoped master queries for workcenters, machines, quality materials, WPS records and electrodes using existing live storage mappings. Examples: `List machines in Assembly`, `How many quality materials?`, `Find WPS for SS316`. Results are limited to explicit fields and up to 20 displayed matches. Narrow the search for more specific results.
- `What data can you access?` lists available modules, direct register queries, screen-based access and draft creation. Administration, security and confidential controls remain manual. Other unsupported data sources and ambiguous actions are not guessed.

## Verification
- 675/675 Node unit tests passed (including six new FR71 tests), using the available Node 22.16.0 and globally installed TypeScript 5.8.3. This is not the project's declared Node 24 dependency environment.
- All five changed source files parsed/transpiled successfully using TypeScript.
- Build and lint could not execute because Vite and ESLint are not installed in the verification environment. Typecheck is blocked by missing `vite/client` definitions. Browser microphone, live authentication, database contents and navigation require local verification.

## Run locally
Use Node 24.x. Keep the existing environment configuration. Run `npm ci`, `npm run verify`, and `npm run dev`. Test with an authorized user before deploying.

## Scope
Changes are limited to assistant code, its permission-checked data reader binding in main.jsx, tests and this release note. No permissions, database schemas, ERP business logic or unrelated screens are changed.
