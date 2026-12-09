# Dream Crew Bookings

Dream Crew Bookings is a polished Next.js marketplace foundation for independent professionals and ambitious teams.

## Run locally

```bash
npm install
npm run dev
```

Seed the configured MongoDB database with the demo marketplace catalog:

```bash
npm run seed
```

The current UI is intentionally usable without credentials. `.env.example` documents the production integrations: Clerk, MongoDB, Gmail SMTP, Cloudinary, Upstash Redis, and Sentry.

### Upstash setup

1. Create a Redis database in the [Upstash Console](https://console.upstash.com/).
2. Open the database details and copy the REST URL and token.
3. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local`.

The app uses Upstash over HTTPS through `@upstash/redis`. Credit-payment submissions use `@upstash/ratelimit` with a sliding window of five requests per minute per caller. Without credentials, the limiter is disabled for local development.

For Gmail email delivery, use a Google App Password rather than your normal Gmail password. Enable two-step verification on the Gmail account, create an App Password, then set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `EMAIL_FROM` in your local `.env` file.

## Architecture notes

- Public discovery is served from MongoDB through `src/lib/repository.ts` and `/api/jobs`, with the demo catalog as a local fallback.
- Clerk owns sign-in and registration at `/sign-in` and `/sign-up`; authenticated users are synchronized into the MongoDB `User` collection on first workspace access.
- MongoDB models cover users, jobs, applications, payments, and the credit ledger. Applications consume 8 credits and payment submissions are idempotent by transaction hash.
- Credit purchases remain `PENDING` until an administrator verifies the transaction and credits the user; this is intentionally a manual-review boundary.

## Next implementation slice

Add Clerk middleware and webhook sync, Mongoose models for users/jobs/applications/payments/credit ledger, then connect the client proposal form and admin payment review to authenticated route handlers.
