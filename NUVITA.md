# Nuvita Naturals storefront

This project is based on [lcmelly/endoville_frontend](https://github.com/lcmelly/endoville_frontend) at commit `b805fc3ec389a0a6e07b23ee2180e7f9e29cb40d`. The separate private preview uses a catalogue snapshot. The Next.js app here reads from the existing React Query hooks and uses the store’s account and basket providers.

## Run the storefront

Use Node.js 24 and npm. Use the existing deployment’s environment values in a private .env.local for development. The example configuration describes the API, Google sign-in, Turnstile, region checks and optional social profiles. The API client defaults to the original production backend if no override is provided. Use a staging API for order testing.

```sh
npm ci
npm test -- --runInBand
npm run build
npm run start
```

For development, run `npm run dev` after installing dependencies.

## What changed

- The homepage and shared navigation use the original mascot, local typefaces and a new responsive layout. The original URLs for products, account, basket, checkout, articles and customer support remain in use.
- The shared store component lives in components/nuvita. ShopLayout connects the storefront to existing hooks. The preview-only basket and checkout handoff are disabled in Next.js.
- Wishlist and country preference persist on the current browser. The basket retains the existing storage key and server sync. The guide filters product names by goal and format. Review the ingredient groupings when the assortment changes.
- The journal highlights a locally relevant article when one is available. Product cards show ratings only with a positive review count and rating.
- The newsletter form opens a subscription request addressed to the existing support mailbox. It does not enrol anyone automatically. Official social links appear when their environment variables are set.
- The terms and privacy headers use the new brand. The existing operator name in the legal text, email domain, API host and route slugs are retained until confirmed.
- The hero portrait, illustrated goals and promotional product still life are generated artwork. Use the original product images and listings for label information. Check the promotional artwork against current packaging before launch.

## Verification

The production build and 22 Jest tests passed. The storefront tests cover navigation, stock limits, basket callbacks, country selection and wishlist state. The desktop and mobile preview was checked with captured prices. Live sign-in, server basket synchronisation, real payments, order creation, inventory updates and newsletter delivery require staging verification. No orders or customer data were sent during testing.
