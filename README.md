# Fee Management Module

A small, reusable fee management module for a training institute, built with Next.js (App Router), TypeScript, Prisma, PostgreSQL, and Tailwind CSS. Currency is PKR.

## Features

- Fee accounts with net fee, paid, balance, and status tracking
- Add payments with auto-generated receipt numbers
- Payment validation (cannot exceed balance, reference required for non-cash)
- Printable receipts
- Searchable account list with total collected and total pending
- Auto-seeding when no data exists

## Setup

1. Copy `.env.example` to `.env` and set your `DATABASE_URL`.
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

Migrations and sample data are applied automatically before the app starts via the `predev` / `prebuild` scripts; you do not need to run `npx prisma migrate dev` or `npm run db:seed` manually.

## Pages

- `/fees` — list fee accounts
- `/fees/new` — create a fee account
- `/fees/[id]` — account details and add payment
- `/fees/receipt/[id]` — printable payment receipt
