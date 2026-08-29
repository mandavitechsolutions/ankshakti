# Mobile Numerology

A Next.js 14 starter for a mobile-number numerology site. It includes a screenshot-inspired centered hero and input card, instant free analysis, paid report products, Supabase persistence, and a server-side Razorpay payment flow.

## What is included

- Mobile-total, Driver, and Conductor calculator with compatibility matrix, harmony scoring, pattern text, and recommended totals in `lib/numerology.ts`.
- Free and paid report products in `lib/products.ts`.
- PostgreSQL schema, RLS policies, and starter products in `supabase/migrations/20260829000000_initial_schema.sql`.
- Secure payment endpoints: create an order, validate Checkout signatures, and validate Razorpay webhook signatures from the raw request body.
- Three report tiers: Free (core analysis), Basic (practical personal guidance), and Detailed (expanded pattern and action plan).
- Customer email delivery through Resend after a verified paid payment, with the email collected only after payment confirmation.
- A protected report page, unlocked only once a corresponding `report_access` record is granted.

## Local setup
1. Install Node.js 18.17 or later, then run `npm install`.
2. Copy `.env.example` to `.env.local` and replace every placeholder with your own project values. Do not commit `.env.local`.
3. Create a Supabase project. In its SQL editor, run the migration file, or install the Supabase CLI and run `supabase db push` after linking the project. If you applied the initial migration before the mobile-number constraint correction, run the follow-up `20260829000100_fix_mobile_number_constraint.sql` migration too.
4. In Razorpay Test Mode, create API keys and set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID`. The secret must remain server-only.
5. Run `npm run dev` and visit `http://localhost:3000`.

## Email reports

Create a Resend account, add and verify a sending domain, then put its API key in `RESEND_API_KEY` and a verified sender such as `Mobile Numerology <reports@your-domain.com>` in `EMAIL_FROM`. Resend requires an API key and, for production sending, a verified domain. The app sends the report only after free access is created or a payment signature/webhook is verified. [Resend's Node.js guide](https://resend.com/docs/send-with-nodejs) documents the API-key and verified-domain setup.

## Report delivery timing

Email is requested only after Razorpay payment verification succeeds. Free reports open directly in the browser without collecting an email address.

## Razorpay configuration

The browser asks `/api/payments/create-order` to create an internal order and a Razorpay order. It never receives the Razorpay key secret. Checkout completion calls `/api/payments/verify`, which validates the `order_id|payment_id` HMAC before access is granted.

Also add a Razorpay webhook pointing to `https://your-domain.com/api/payments/webhook`, subscribe to `payment.captured`, and copy its webhook secret to `RAZORPAY_WEBHOOK_SECRET`. The webhook independently verifies the raw-body HMAC, so access does not rely on a browser redirect.

For local webhook testing, use a secure tunnel such as the Razorpay CLI or another HTTPS tunnelling tool; never place a webhook secret in client-side code.

## Supabase and users

The schema supports optional `auth.users` ownership now. The starter intentionally permits an anonymous free-analysis flow and uses the server-side service role to create report/order records. Add Supabase Auth (email OTP, Google, etc.) before production if reports must be recoverable by account; set `user_id` from the verified server session and remove anonymous report lookup/access patterns.

## Deploying

Deploy to Vercel or any Node-compatible host. Add the same environment variables in the host's encrypted environment settings, apply the Supabase migration to production, and change `NEXT_PUBLIC_APP_URL` and the Razorpay webhook URL to the production domain. Use Razorpay live credentials only after the test payment and webhook paths have been verified.

## Security notes

- `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are server-only; do not give them a `NEXT_PUBLIC_` prefix.
- Price is selected on the server from the trusted `PRODUCTS` catalogue; client-supplied prices are ignored.
- The relationship matrix is a configurable product rule, not a scientific claim. Review it with the domain owner before launch.
