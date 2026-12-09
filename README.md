# Dream Crew Bookings

Dream Crew Bookings is a polished Next.js marketplace foundation for independent professionals and ambitious teams.

## Run locally

```bash
npm install
npm run dev
```

The current UI is intentionally usable without credentials. `.env.example` documents the production integrations: Clerk, MongoDB, Gmail SMTP, Cloudinary, Upstash Redis, and Sentry.

### Upstash setup

1. Create a Redis database in the [Upstash Console](https://console.upstash.com/).
2. Open the database details and copy the REST URL and token.
3. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local`.

The app uses Upstash over HTTPS through `@upstash/redis`. Credit-payment submissions use `@upstash/ratelimit` with a sliding window of five requests per minute per caller. Without credentials, the limiter is disabled for local development.

For Gmail email delivery, use a Google App Password rather than your normal Gmail password. Enable two-step verification on the Gmail account, create an App Password, then set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `EMAIL_FROM` in your local `.env` file.

## Architecture notes

- Public discovery is server-rendered through `src/app/jobs` and the `/api/jobs` route.
- Payment submissions are validated server-side with Zod and return `PENDING`; credits must only be allocated by a future authenticated admin approval service.
- `src/lib/data.ts` is demo content for the first vertical slice. Replace it with Mongoose repositories when `MONGODB_URI` and Clerk are configured; the API boundaries are kept separate so this migration does not touch the UI.
- Use MongoDB transactions for payment approval + wallet ledger writes, with an idempotency key on the payment transaction hash.

## Next implementation slice

Add Clerk middleware and webhook sync, Mongoose models for users/jobs/applications/payments/credit ledger, then connect the client proposal form and admin payment review to authenticated route handlers.
