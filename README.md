# Rok Pet

A phone-first website to find lost pets in Phnom Penh.
Design Thinking, RUPP ITE G10 E4, Group 6.

## Layout

```
apps/web          Next.js website + API (route groups: (public) (auth) (user) (admin))
apps/worker       background jobs (pg-boss) + Telegram bot
packages/core     business rules, one folder per feature
packages/db       Drizzle schema + migrations
packages/clients  outside services: photo service, email, storage, Telegram
compose.yaml      local Postgres with PostGIS + pgvector
```

## Run it

```
bun install
cp .env.example .env              # fill in the secrets
cp .env apps/web/.env.local
bun run db:up        # Postgres on 127.0.0.1:5433
bun run db:migrate
bun run dev          # website on http://localhost:3000
bun run dev:worker   # background jobs
```

## Checks

```
bun run typecheck
bun run test
```

## Rules

- Set up each tool with its own command first (`create-next-app`, `shadcn init`, `drizzle-kit generate`). After that, change the files freely.
- Write every setup command and every config change in [docs/setup-log.txt](docs/setup-log.txt).
- `page.tsx` only places the sections. One section, one component, next to its page.
- A component moves to `src/components` only when 2 pages use it.
- Business rules live in `packages/core` services. Routes and jobs stay thin.
- API data in TanStack Query. Only the post draft lives in Zustand.
- Every time is stored in UTC and shown in Phnom Penh time (UTC+7).
- Database changes: edit `packages/db/src/schema.ts`, then `bun run db:generate`.

## Comments

- Big blocks: `// =========================` banners with an UPPERCASE name.
- JSX blocks: `{/* HEADER */}`, `{/* LIST */}`, `{/* EMPTY STATE */}`.
- Steps inside a function: `// 1. save the report`, `// 2. add the job`.
