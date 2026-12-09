# SYNCIFY Studio

Staff quotations and invoices for SYNCIFY smart home projects. Next.js on Vercel with **Supabase Postgres** and Auth.js.

## Features

- Staff login; admins create and manage users
- Shared quote and invoice history with created/edited-by audit trail
- Permanent installation section (% of products; complimentary option with original price shown)
- Internal markup % (staff-only control; client sees marked-up prices)
- "Show price of each item" checkbox: turn it off to give the client items and quantities only, with just the total price
- Discount warning when above 7% (staff confirmation required)
- Room-prefixed item names on the client document
- Money formatting without trailing `.00`
- Convert a quotation into an invoice

## Setup

1. In [Supabase](https://supabase.com/dashboard) → your project → **Settings → Database**, copy the **URI** connection string (and database password).
2. Copy `.env.example` to `.env` and fill in:

```
DATABASE_URL=...   # Supabase Database URI (session pooler or direct)
AUTH_SECRET=...    # openssl rand -base64 32
ADMIN_EMAIL=admin@syncify.com
ADMIN_PASSWORD=your-secure-password
NEXTAUTH_URL=http://localhost:3000
```

3. Install and initialize:

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

4. Open http://localhost:3000 and sign in with the admin credentials.

## Deploy on Vercel

1. Import the GitHub repo `welo154/syncify-quotation`.
2. Add the same env vars (set `NEXTAUTH_URL` to your Vercel URL, e.g. `https://syncify-quotation.vercel.app`).
3. Deploy, then from this folder run once against production DB:

```bash
npx prisma db push
npm run db:seed
```
