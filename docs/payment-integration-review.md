# Checkout integration review

This document describes behavior observed in the supplied production React and PHP source. It is a code review, not a penetration test or payment-security certification.

## Frontend configuration

The original React app reads `window.MY_CHECKOUT`. The original WordPress shortcode writes that same global and supplies a REST URL, WordPress REST nonce, Square application ID, Square location ID, environment, and optional Mapbox public token. The sanitized React portfolio copy uses `window.PORTFOLIO_CHECKOUT`; `wordpress/examples/checkout-runtime-config.php` demonstrates the corresponding neutral configuration name.

The Square access token is referenced only by the PHP payment handler and is not part of the browser configuration. Keep it server-side.

## Confirmed payment flow

1. React reads the WooCommerce Store API cart.
2. The browser tokenizes card details with Square Web Payments SDK.
3. The browser calls Square buyer verification and obtains a verification token.
4. React sends the payment token, verification token, and billing fields to the WordPress REST endpoint.
5. PHP creates a WooCommerce order, derives the amount from the order total and currency from WooCommerce settings, then sends a server-to-server request to Square.
6. PHP checks that Square returned a payment ID, a `COMPLETED` status, the expected amount, and the expected currency before calling WooCommerce's `payment_complete()` method.
7. The cart is emptied after those checks pass.

## Issues to resolve or explicitly document

- **Idempotency across retries:** the handler generates a new UUID idempotency key for each incoming request and creates a new WooCommerce order before the Square request. A repeated browser submission can therefore create a new order and a new Square idempotency key. Implement a stable payment-attempt identifier and persist/reuse it across retries; add duplicate-submission protection and reconciliation for ambiguous network outcomes.
- **Public endpoint controls:** the REST route uses a public permission callback. A nonce is sent to the browser and should not be treated as authentication. Review rate limiting, bot/abuse controls, session/cart binding, and validation of every billing field.
- **Currency consistency:** the React source hardcodes `CAD` for Square buyer verification and the payment request UI, while PHP obtains the actual currency from WooCommerce. Ensure the store currency is constrained to CAD or derive the browser currency from server-provided configuration and verify it server-side.
- **Wallet total lifecycle:** the payment request is created from the total available during Square initialization. Confirm the wallet's displayed total is refreshed if cart totals change after initialization.
- **Square initialization lifecycle:** the React effect depends on `cartLoading` and `totalString`, creates payment/card objects asynchronously, and does not visibly destroy/detach them on effect cleanup. Test for duplicate initialization and stale wallet totals when the cart changes.
- **Error handling:** review provider error details returned to the browser and ensure logs do not retain unnecessary personal or payment-related information.
- **Order lifecycle:** define cleanup/reconciliation for pending orders when tokenization, verification, Square requests, or response handling fail.

## Original shortcode/module-handle mismatch

The original checkout shortcode calls the Vite helper with `apps/my-checkout/dist` as its handle prefix. The helper appends `-js`, producing `apps/my-checkout/dist-js`. The original `script_loader_tag` allowlist contains `my-checkout-js`, not that generated handle. These values do not match, so the checkout entry script is not transformed to `type="module"` by that allowlist. The sanitized portfolio examples use a consistent neutral handle (`portfolio-checkout-module`) in both the enqueue helper and filter. Verify the original production integration before changing it; this review does not alter the live plugin.

## Public identifiers and secrets

Square application and location IDs and a restricted public Mapbox token are browser configuration values. A Square access token, private API key, database credential, or other server secret must never be placed in React source, a Vite `VITE_*` variable, or the browser runtime configuration. Restrict public Mapbox tokens to the required origins and APIs.
