# Agent Notes

## Stack

- Next.js 14 App Router, TypeScript
- Prisma ORM with PostgreSQL
- Tailwind CSS, custom teal primary color (#059B8A)

## Conventions

- `app/` — Next.js routes and page components
- `lib/` — Prisma client (`prisma.ts`), server actions (`actions.ts`), migration runner (`migrate.ts`), utilities
- `components/` — shared React components
- `prisma/` — schema, seed script and migration SQL
- Use PKR formatting helper in `lib/money.ts`
- Server actions handle mutations; pages fetch directly with `prisma`

## Run

```bash
npm install
npm run dev
```

Migrations and sample seed data are applied automatically before the app starts via the `predev` / `prebuild` scripts, which run `scripts/prepare.ts` using `lib/migrate.ts`.

## Decisions

- No login, no students/courses/batches tables — only fee accounts and payments.
- Database URL is read from `DATABASE_URL` environment variable.
- Migrations in `prisma/migrations/` are run automatically if `fee_accounts` does not exist, then seed runs if the table is empty.
- Receipt numbers auto-increment from the latest `RCP-XXXX` value.
- Net fee = total fee - discount; status recalculated on every payment.
