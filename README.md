# Fast Touch

A React and Vite directory with Neon Auth, Neon Postgres, and Neon Object Storage.

## Local setup

1. Install dependencies with `npm install`.
2. Pull branch credentials with `neon env pull`.
3. Set `ADMIN_PASSWORD` and `VITE_PAYSTACK_PUBLIC_KEY` in `.env.local`.
4. Start the app with `npm run dev`.

The production API uses Vercel functions in `api/`. Configure the Neon variables from `.env.example` in the Vercel project. Configure Google OAuth credentials for the Neon Auth branch before using Google sign-in.

Database changes live in `db/migrations/`. Apply migrations with `node --env-file=.env.local scripts/apply-migration.mjs <migration-file>`.
