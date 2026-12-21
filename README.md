# QMC accounts

Hospital accounts software for Qadir Medical Complex: daily income/expense entry, day close, journal vouchers, payroll, doctors, ledger, trial balance, P&L, balance sheet, Excel/PDF/database export.

- `src/`, `convex/`, `index.html` - the Vite + Convex app (login, roles, change log). Deploys on Vercel.
- `standalone/index.html` - single-file version (local login, data in the browser).

## Deploy
1. Create a Convex project and a Production Deploy Key.
2. In Vercel add env var `CONVEX_DEPLOY_KEY` (Production). Never commit it.
3. Vercel runs `npx convex deploy --cmd 'npm run build'` (see `vercel.json`).
