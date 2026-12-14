# TinyTask accounts and billing

## Product behavior

Standard tools work without an account. A free account saves up to 10 brands (colors, font, business details and compact logos) and selected tool preferences across devices. Free logo copies fit within 192 × 192 px and 24 KB per image. Pro copies fit within 1,600 × 1,600 px and 190 KB per image; complex images may be reduced further. Images are rasterized to WebP, preserve transparency, and are never enlarged. Original device files are unchanged. Upload the original again after upgrading to restore detail removed from a compact copy.

The same ten-brand allowance applies to Free and Pro. Three logo slots per brand stay below Firestore's document limit. Saved brands live in `users/{uid}/brands/{brandId}`; reads and writes go through verified server routes. Free reads of a previously saved Pro brand return compact copies without changing the stored Pro copy. Saving that brand on Free replaces it with compact copies.

Preferences are saved explicitly from the account dashboard and restored at sign-in. The allowlist covers QR size/colors/code type, case conversion options, sign style/colors, and greeting card layout/zoom. Tool text, QR payloads, greeting card panels, images, and uploaded files are excluded.

Google and Facebook use Firebase's popup flow, with a password alternative and friendly cancellation, blocked-popup, and duplicate-provider messages. A social sign-in creates a free account automatically. Email signup only asks for email and password. Firebase console password policy must match the minimum eight-character guidance in the form.

## Activation

Public tools and on-device brand trials remain usable with no credentials. Signup shows an unavailable notice until client and server account configuration exists. Social buttons remain disabled until their provider flags are enabled. Pro checkout stays disabled until all billing keys are present. No placeholder keys can initiate a payment.

### Firebase

Use a Firebase project owned by the TinyTask operator. Create a web app, enable Firestore, and deploy the repository's rules **before enabling sign-in**:

```sh
firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
```

These rules allow a user to read their own profile for live plan updates. Profile creation and all writes use verified server routes; clients cannot edit roles, plans or Stripe customer associations. Never use test-mode Firestore rules in production.

Enable Email/Password, Google, and Facebook in Firebase Authentication. Add `tinytask.tech` as an authorized domain. For Facebook, register a Meta developer app, enable Facebook Login, and register the exact OAuth handler URI shown by Firebase (`https://YOUR_AUTH_DOMAIN/__/auth/handler`). Enter the Meta app ID and secret in the Firebase console, not the client app. Configure any required Meta privacy/deletion URLs and publish the app for ordinary users; developer-only mode does not enable general public login.

Configure these Vercel environment variables for the production project:

| Name | Type | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Config | Firebase web-app API key |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Config | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Config | Auth domain registered with the project |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Config | Firebase web-app ID |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Config | Set to `true` only after Google is enabled and tested |
| `NEXT_PUBLIC_FACEBOOK_AUTH_ENABLED` | Config | Set to `true` only after Facebook is enabled and publicly available |
| `FIREBASE_CLIENT_EMAIL` | Secret | Service-account email for server Auth and Firestore access |
| `FIREBASE_PRIVATE_KEY` | Secret | Corresponding private key; escaped newlines are supported |

Do not put a service-account key, Facebook secret, Stripe secret, or webhook signing secret into a `NEXT_PUBLIC_` variable, repository, chat message, or PR. Adding a service-account key grants backend access and needs the operator's explicit approval. Use separate Firebase test projects for previews and local integration tests.

### Stripe

Use the operator's existing Stripe account. First configure and test in Stripe's sandbox; use separate production and preview credentials.

1. Create a recurring TinyTask Pro price: **$9 USD each month**. The server validates the amount, currency, recurring interval, and price status before creating checkout.
2. Enable the Stripe Customer Portal, including payment-method updates, receipts, and cancellation at period end.
3. Configure the endpoint `https://tinytask.tech/api/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`.
4. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` as Vercel Secrets; add `STRIPE_PRICE_ID` and `APP_URL=https://tinytask.tech` as Config values.
5. Redeploy. Build-time public Firebase values and provider flags require a rebuild.

A signed webhook retrieves the current subscription before applying entitlements; a checkout success URL cannot grant Pro. Existing subscriptions open the customer portal instead of buying another. A per-user checkout lease and short-lived session cache reduce duplicate checkouts. Webhook retries are idempotent state updates. Account profile data, plan and role changes, and billing association are server controlled.

## Verification

```sh
npm run lint --workspace=apps/web
./node_modules/.bin/tsc --noEmit -p apps/web/tsconfig.json
node --import ./apps/web/tests/register-ts.mjs --test apps/web/tests/account-policies.test.mjs
npm run build --workspace=apps/web
```

Local browser checks cover the homepage graphic and remembered collapse choice, mobile layouts, signup modes, on-device brand saving, and disabled services when credentials are missing. Unit tests check actual logo output dimensions/transparency, invalid input rejection, and preference privacy filtering.

Before enabling public signup and purchasing, verify against the actual configured services: create an email test account, use Google and Facebook (including Facebook's public mode), save a brand and restore it on a second session, confirm another user cannot read it, complete a Stripe sandbox checkout, verify the signed webhook activates Pro, refresh, manage/cancel the subscription, verify access remains until period end, then verify compact-logo behavior after expiry. Test duplicate clicks and replayed/out-of-order webhook events. These service-backed checks cannot be replaced by an unconfigured preview or local UI pass.
