# QMC accounts

Hospital accounts software for Qadir Medical Complex: daily income/expense entry, day close, journal vouchers, payroll, doctors, ledger, trial balance, P&L, balance sheet, Excel/PDF/database export.

- `src/`, `convex/`, `index.html` - the Vite + Convex app (login, roles, change log). Deploys on Vercel.
- `standalone/index.html` - single-file version (local login, data in the browser).

## Deploy
1. Create a Convex project and a Production Deploy Key.
2. In Vercel add env var `CONVEX_DEPLOY_KEY` (Production). Never commit it.
3. Vercel runs `npx convex deploy --cmd 'npm run build'` (see `vercel.json`).


## Database tables (Convex)

Each kind of data has its own table; every row keeps the full document in `data` plus indexed columns.

| Table | Holds | Indexed by |
|---|---|---|
| `dailyEntries` | one document per day: income, expenses, doctor figures | `key`, `date` |
| `dayClosings` | closed days (cash count, lock) | `key`, `date` |
| `journalVouchers` | journal, payment and receipt vouchers | `key`, `date` |
| `advances` | advances / loans | `key`, `date` |
| `staff`, `doctors` | employees, doctors | `key` |
| `payroll` | monthly payroll sheets | `key`, `ym` |
| `monthlyDetails` | previous-month detail | `key`, `ym` |
| `bankBooks` | cheque register, bank reconciliation | `key` |
| `settings` | chart of accounts, heads, budget, logo (admin only) | `key` |
| `auditLog` | app activity log | `key` |
| `members`, `users`, `logins`, `changeLog` | accounts, roles, sign-in history, every change (before/after) | |

The old single `records` table is only read once: when an owner/admin signs in, any rows still in it are copied into the tables above.
