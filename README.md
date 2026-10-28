# Fast Touch

A React and Vite directory with Neon Auth, Neon Postgres, and Neon Object Storage.

## Local setup

1. Install dependencies with `npm install`.
2. Pull branch credentials with `neon env pull`.
3. Set `ADMIN_PASSWORD` and `VITE_PAYSTACK_PUBLIC_KEY` in `.env.local`.
4. Start the app with `npm run dev`.

The API handlers in `api/` support Vercel functions and the Express server used by Render. Configure the Neon variables from `.env.example` in the hosting project. Configure Google OAuth credentials for the Neon Auth branch before using Google sign-in.

## Render deployment

Deploy this repository as a Render Web Service with build command `npm install && npm run build` and start command `npm run server`. The Express server serves the built Vite app and its `/api/*` routes from the same service. Set `DATABASE_URL` and the other app secrets from `.env.example` in Render; Render supplies `PORT` automatically. Leave `VITE_API_URL` empty for this same-origin setup.

To host the frontend as a separate static site instead, use `npm run build` and publish `dist`, then set `VITE_API_URL` to the Render Web Service URL when building the frontend. The API server enables CORS for that frontend.

Database changes live in `db/migrations/`. Apply migrations with `node --env-file=.env.local scripts/apply-migration.mjs <migration-file>`.
