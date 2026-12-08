<<<<<<< HEAD
# Work-Space
=======
# Dream Crew Bookings

Dream Crew Bookings is a polished Next.js marketplace foundation for independent professionals and ambitious teams.

## Run locally

```bash
npm install
npm run dev
```

The current UI is intentionally usable without credentials. `.env.example` documents the production integrations from the project brief: Clerk, MongoDB, Resend, Cloudinary, Upstash, and Sentry.

## Architecture notes

- Public discovery is server-rendered through `src/app/jobs` and the `/api/jobs` route.
- Payment submissions are validated server-side with Zod and return `PENDING`; credits must only be allocated by a future authenticated admin approval service.
- `src/lib/data.ts` is demo content for the first vertical slice. Replace it with Mongoose repositories when `MONGODB_URI` and Clerk are configured; the API boundaries are kept separate so this migration does not touch the UI.
- Use MongoDB transactions for payment approval + wallet ledger writes, with an idempotency key on the payment transaction hash.

## Next implementation slice

Add Clerk middleware and webhook sync, Mongoose models for users/jobs/applications/payments/credit ledger, then connect the client proposal form and admin payment review to authenticated route handlers.
>>>>>>> 898286e (Initial COmmit)
