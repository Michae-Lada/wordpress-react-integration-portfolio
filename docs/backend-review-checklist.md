# Backend review checklist (not a security certification)

The production PHP source was inspected to understand the portfolio architecture. The following items should be reviewed before any backend code is published or before making security claims about the live implementation.

- Review public REST routes for abuse controls, rate limiting, input validation, and correct WooCommerce session handling. Public guest-cart access may be required for an online store, but public callbacks should be intentionally designed and tested.
- Treat a WordPress REST nonce as request-integrity/CSRF protection in its intended context, not as user authentication for anonymous visitors.
- Review checkout retry behavior and payment idempotency across repeated client submissions, network timeouts, and ambiguous Square responses. The supplied handler creates a new UUID idempotency key per request and creates the WooCommerce order before calling Square, so retries are not obviously deduplicated.
- Confirm server-side validation of order ownership, cart/session association, order totals, currency, payment status, and payment identifiers. The React source hardcodes CAD for Square verification while PHP uses the configured WooCommerce currency; keep these aligned.
- Review order creation failures and cleanup/reconciliation paths so abandoned or duplicate pending orders are handled appropriately.
- Review error messages and logs to avoid disclosing unnecessary payment-provider or customer information.
- Verify that secrets are stored outside the repository and are never emitted into frontend runtime configuration.
- Review the order-summary endpoint's order-key handling and the information it returns.

These are review topics, not findings that the live site is compromised. No full penetration test, dependency audit, or production test was performed as part of preparing this portfolio draft.
