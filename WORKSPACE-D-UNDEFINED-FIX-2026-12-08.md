# DFAB OneERP — workspace `d is not defined` fix

## Root cause
`HomePage` calculated `d` inside the executive-strip inline function but referenced `d.pendingApprovals` outside that function in the Daily command center Approvals card. JavaScript throws a ReferenceError when rendering the Home page.

## Changes
- `src/main.jsx`: compute `dashboardData=enterpriseDashboardData(access)` at `HomePage` scope; both executive-strip and Approvals command tile use that same value. No Supabase RPC or other runtime flow changed.
- `tests/v2-scoped-contract.test.js`: update the earlier source assertion for the corrected shared data variable.
- `tests/dashboard-approvals-scope.test.js`: regression assertion that checks dashboard data is in scope.

## Verification
- `npm test`: 234 passed, 0 failed.
- `npm run build`: cannot run in this environment because the local Vite binary is missing (incomplete dependency installation).
- `npm run typecheck`: blocked by missing locally installed `@types/estree` and `@types/json-schema` packages.
- Live browser rendering on Vercel: not tested; requires a deployment.
- No SQL migrations needed and no database records changed.

## Deploy
Copy changed source/tests into the current project, use Node 24, run `npm ci`, `npm run build`, then commit and push. Confirm the new commit is deployed in Vercel and refresh the dashboard.
