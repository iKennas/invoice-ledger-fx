# Invoice Ledger FX

Cross-border invoicing with **VAT calculation**, **FX conversion** to a base currency (EUR), and **Stripe** payment intents. Built for freelancers and small agencies billing clients in multiple currencies.

## Features

- Create invoices in USD, GBP, or EUR
- Automatic 20% VAT (configurable per invoice)
- FX rates converted to EUR ledger totals
- Stripe PaymentIntent on `/api/invoices/:id/pay`
- PostgreSQL schema in `server/migrations/`

## Stack

React · Vite · Node.js · Express · Stripe · PostgreSQL

## Project layout

```
client/              React dashboard
server/
  src/fx.ts          VAT + FX math
  migrations/        SQL schema
  scripts/migrate.js Migration runner
```

## Run locally

```bash
# Server
cd server && cp .env.example .env && npm install && npm run dev

# Client (separate terminal)
cd client && npm install && npm run dev
```

Apply migrations when Postgres is running:

```bash
DATABASE_URL=postgresql://... npm run db:migrate
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/invoices` | List ledger |
| POST | `/api/invoices` | Create with FX + VAT |
| POST | `/api/invoices/:id/pay` | Create Stripe intent |

## Tests

```bash
cd server && npm test   # FX, VAT, totals
cd client && npm test   # formatting helpers
```

## License

MIT
