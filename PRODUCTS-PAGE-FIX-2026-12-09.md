# Products page — strictly scoped fix (2026-12-09)

Baseline: DFAB-OneERP-Invoice-Dual-Key-Fix-2026-12-09.zip. The later invoice UPSERT SQL patch is independent and is not changed or reapplied here.

## Changes
- ProductListPage now defaults to ALL, revealing the existing Products table on entry instead of waiting for a status-card click. The existing product-code → profile → Edit Product → Taxation details flow is retained.
- Product Group options come only from the existing group master names and saved product group column (index 3), not the generic product suggestion provider. Blank/dash entries and duplicate exact names are removed by existing uniqueText. Group matching handles surrounding whitespace.
- Search remains visible when no products match, so a search can be cleared. No records are seeded or restored automatically.

## Scope
Only src/main.jsx changed, and only inside ProductListPage. Added tests/product-list-visibility.test.js. No SQL, database data, RLS, other routes or workflows changed. No HSN data updated automatically.

## Verification
- npm test: 289 passed, 0 failed (286 existing + 3 new); used globally installed Version 5.8.3 for tests requiring TypeScript.
- New tests: default All Products route contract, group-source options with fixtures, search zero-match recovery and JSX parse. These are source/logic checks, not live browser tests.
- npm ci --offline: blocked by uncached yocto-queue dependency. npm run verify stops at missing ESLint. Full lint, project typecheck, Vite build and live product editing not verified here.
- Original-file preservation: 364 unchanged; zero deleted.

## Deployment
Extract the patch into the existing ERP root (keep .env). Use Node.js 24, run npm ci and npm run verify. After checks pass, commit only src/main.jsx and tests/product-list-visibility.test.js, push to main and check Vercel. Verify Products opens with all saved rows, group selector contains group names, and PRD-00081 opens for HSN editing. If All Products is genuinely empty, inspect the authenticated product collection in Supabase rather than restoring sample records. No additional SQL needed for this UI fix.
