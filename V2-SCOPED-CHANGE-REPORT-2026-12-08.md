# DFAB OneERP — v2 Scoped Change Report

**Source baseline:** DFAB-OneERP-Workspace-Render-Fix-2026-12-08.zip (the most recent uploaded code artifact available). This is not a direct checkout of the current Vercel deployment. No production data or Supabase project was accessed.

## Change matrix

| v2 issue | Status | Changes / limitations |
| --- | --- | --- |
| 1. Deep links 404 | Implemented locally; deployment not verified | Added root `vercel.json` SPA rewrite excluding `/api/`. Browser cold-load test against Vercel pending. |
| 2. Print | Improved, not acceptance-certified | `src/process-print.jsx`, `.css`: preserves existing A4 view for eight types, adds amount-in-words and optional party address/GSTIN from saved document fields. A single page for arbitrary rows and exact totals against real sample records were not established. |
| 3. Admin layout / routes | Targeted repair; browser verification pending | `src/admin-control.jsx`, `.css`: route-aware groups, history navigation/popstate, scoped fixed column layout, contrast, and under-900px collapse. Requires viewport checks on deployed build. |
| 4. Session restore | Timeout safeguard implemented; 2-second target unproven | `src/main.jsx`: 8s fallback with login message, guard against stale completion, no timeout for invitations. Existing session refresh and Supabase initialization paths preserved; no claim of warm-load <2s or fully parallelized access checks. |
| 5. Numbering | Existing transactional implementation retained; register filter added | `src/process-workspace.jsx`: series filter; original `erp_commit_process_numbered` migration included from baseline unchanged. No SQL deployed; ten concurrent inserts not tested. |
| 6. Test data isolation | Not completed | Existing per-document archive markers retained. Cross-module metadata flags, party test markers, dashboard/pick-list exclusions, and admin preview/typed-confirmation workflow still need coordinated Supabase implementation. No records archived or deleted. |
| 7. Approval count | Local mismatch corrected | `src/main.jsx`: daily command Approvals tile uses the same `pendingApprovals` source as My Inbox; bell and Pending Approvals were already using the same `pendingDocuments` calculation. Live four-way verification pending. |
| 8. Sidebar navigation | Partial improvement | `src/main.jsx`, `src/styles.css`: module/report filter and per-user persisted accordion state. Original menu destinations retained. Duplicate removal and searchable grouped reports index not complete. |
| 9. Welding copy | Implemented locally | `src/main.jsx`: unlocked copy changes to “Welding active · sign in to continue”. Keyboard and browser acceptance unverified. |

## Preservation and testing

- No existing SQL, database rows, IDs, audit data, RPC signatures, or Edge Function definitions modified in this package.
- No changes to global command search, register CSV implementation, master party validation, route-card operations editor or report-query functions.
- `node --test tests/*.test.js`: **229 passed, 0 failed** (includes 5 new source/contract tests).
- All four modified JSX files checked with the global TypeScript parser: **0 syntax errors**.
- Full `npm ci` timed out; production Vite build, ESLint and typecheck not completed. Container has Node.js 22; project requires 24.
- Live browser verification, Supabase RLS checks, print versus actual document amounts, and full ERP document chain **not performed**.

**Deployment:** Not deployed. Keep current production unchanged until build, auth, refresh, print and real-data workflows pass in staging. An `.env` is not included; preserve your existing local environment configuration.
