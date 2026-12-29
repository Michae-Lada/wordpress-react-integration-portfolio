# WordPress + React E-commerce Integration

A portfolio case study showing four small React applications connected to a WordPress and WooCommerce store.

## What is included

| Application | What it demonstrates |
|---|---|
| **Cart** | Reads the WooCommerce cart, removes items, and animates the move to checkout. |
| **Checkout** | Collects customer details, assists with addresses, and integrates Square Web Payments through WordPress. |
| **Navigation** | Displays an animated, full-screen navigation menu. |
| **Destinations** | Presents a parallax product gallery with product details and add-to-cart interactions. |

## Main technologies

React · TypeScript · Vite · SCSS · WordPress · WooCommerce · WordPress REST API · Square Web Payments SDK · Mapbox Search JS · React Spring

## Project layout

```text
frontend/       Four independent React applications
wordpress/      Sanitized PHP integration examples
docs/           Architecture, setup, and review notes
```

Each frontend application has its own `package.json` and lockfile. They are installed and built separately.

## Run an application locally

You need a current Node.js LTS release and npm. Open a terminal in one of the application folders, for example `frontend/cart`, then run:

```bash
npm ci
npm run dev
```

To create a production build:

```bash
npm run build
```

Repeat those commands in `frontend/checkout`, `frontend/navigation`, and `frontend/destinations` as needed. See [the build guide](docs/build-verification.md) for Windows PowerShell commands.

## WordPress examples

The `wordpress/examples/` folder contains rewritten examples for:

- mounting a React app with a WordPress shortcode;
- finding Vite-generated JavaScript and CSS files;
- loading a Vite entry script as an ES module;
- passing browser-safe checkout configuration to React.

These are teaching examples, not a complete installable WordPress plugin. The original production plugin and payment handler are intentionally excluded.

## Important limitations

This is a **sanitized portfolio review copy**, not a turnkey store. It does not include the production WordPress backend, live store data, production configuration, `node_modules`, or compiled `dist` files. Some features need a compatible WordPress/WooCommerce test site and correctly configured third-party services.

The source has received a limited privacy and code review, but it has **not** received a complete security, licensing, accessibility, or production-readiness audit. Read the [checkout review](docs/payment-integration-review.md) before presenting the payment flow as production-hardened. Never commit API secrets, database credentials, customer information, or real order data.

## Author

Independent web development project.
