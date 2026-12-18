# Society Accounts

Monthly maintenance, expenses and balance sheet for a housing society. Built with Next.js, MongoDB and Tailwind CSS.

## Start

1. Create a free MongoDB Atlas database, or install MongoDB on this computer. On Windows 10 use version 7.0, because 8.3 did not start there.
2. Copy `.env.example` to `.env.local` and fill it in: database address (ending in `/society`), session secret, and the admin mobile number and password.
3. Run:

```bash
npm install
npm run seed   # creates the admin account, and updates database indexes. Safe to repeat
npm run dev    # http://localhost:3000
```

4. Sign in as admin, open **Societies**, and add a society together with its pramukh. Give the pramukh their mobile number and special password. The pramukh signs in and adds the members.

## Who can do what

| Account | Created by | Signs in with | Access |
| --- | --- | --- | --- |
| Admin (developer) | `npm run seed` | Mobile and special password | All societies: totals, and can open any society and do everything its pramukh can |
| Pramukh | Admin | Mobile and special password | Own society: members, payments, expenses, settings |
| Member | Pramukh | Mobile, and mobile as first password | Own society, view only: dashboard, balance sheet, own profile |

The admin sees each society's pramukh, flats, this month's received, pending and spent money, and the money in hand. Everything is kept apart by society, so one society can never see or change another.

## How the money is counted

- A new month opens by itself. It copies the monthly amount and the fixed expenses from Settings.
- Money in hand = opening balance + maintenance received + other income − spent. It carries into the next month.
- Other income is money besides maintenance: flat transfer fee, parking, hall rent. The pramukh adds it on the Payments page, and it shows in the balance sheet.
- The balance sheet downloads as a PDF. Amounts are written as Rs. and names should be in English letters, because the PDF uses built-in fonts.
- A payment counts in the month it was paid **for**, even if the money came later.
- Changing the monthly amount never changes older months.
- Removing a member keeps their old payments in the balance sheet.
- Each society has its own monthly amount, opening balance, fixed expenses and months.

## Folders

```
app/
  api/            Every change to data. One folder per thing, each with route.ts
  (auth)/login/   Sign in page
  (society)/      Pages after sign in: societies (admin), dashboard, members, payments...
services/         Database work as plain functions (read and write)
models/           Mongoose models
components/       UI grouped by feature. ui/ has the shared parts
lib/
  api/            handler() wrapper and the common response
  client/         request() used by forms to call the API
  auth.ts         Who is signed in, and permission checks
  validation.ts   Input rules
scripts/seed.ts   Creates the first accounts
proxy.ts          Sends visitors without a session to the sign in page
```

## API

Every route answers with the same shape:

```json
{ "success": true, "message": "Payment saved.", "data": null }
{ "success": false, "message": "You only have view access." }
```

| Route | Methods | Who |
| --- | --- | --- |
| /api/auth/login, /api/auth/logout | POST | Anyone |
| /api/auth/password | PUT | Signed in |
| /api/societies | GET, POST | Admin |
| /api/societies/select | POST | Admin |
| /api/members | GET, POST | Admin, pramukh |
| /api/members/:id | PUT, DELETE | Admin, pramukh |
| /api/members/:id/reset-password | POST | Admin, pramukh |
| /api/payments | POST, DELETE (?userId=&month=) | Admin, pramukh |
| /api/payments/bulk | POST (many flats paid in cash) | Admin, pramukh |
| /api/expenses, /api/expenses/:id | POST, PUT, DELETE | Admin, pramukh |
| /api/fixed-expenses, /api/fixed-expenses/:id | POST, PUT, DELETE | Admin, pramukh |
| /api/settings | PUT | Admin, pramukh |
| /api/incomes, /api/incomes/:id | POST, PUT, DELETE | Admin, pramukh |
| /api/balance-sheet?month=YYYY-MM | GET | Signed in |
| /api/balance-sheet/pdf?month=YYYY-MM | GET (downloads a PDF) | Signed in |

To add a route: write the logic in `services/`, then a `route.ts` that calls `authorizeManager()`, `parseWith(schema, body)`, the service, and `success(...)`.
