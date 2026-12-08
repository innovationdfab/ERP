# DFAB OneERP — workspace initialization crash fix

## Symptom
Workspace error boundary displays `Cannot access 'Ce' before initialization` after authentication.

## Root cause
In `src/main.jsx`, the global-search useEffect dependency array accessed `cloudRevision` before its `useState` declaration. JavaScript temporal-dead-zone access throws a ReferenceError during component rendering. Production minification can rename the identifier (for example, to `Ce`).

## Fix
Moved `const [cloudRevision,setCloudRevision]=useState(0)` above the search effect. The effect and its dependencies are unchanged; no authentication, database, role, navigation, or document-flow behavior was modified.

## Files changed in this fix
- `src/main.jsx` — correct state declaration order.
- `tests/workspace-initialization-order.test.js` — regression assertion.
- This report.

## Verification
- `npm test`: 224 passed, 0 failed (with locally available global TypeScript linked temporarily for testing).
- Full Vite build and live browser smoke tests: not run; project dependencies are incomplete in this environment. The patch has not been deployed to Vercel.
- SQL updates: none.

## Deployment
Replace source from this package, install dependencies using Node 24 and run `npm ci && npm run lint && npm run typecheck && npm test && npm run build` before deploying. Deploy the resulting frontend to Vercel. If the error persists, capture the browser stack trace and deployed bundle version.
