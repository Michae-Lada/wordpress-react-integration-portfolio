# Architecture overview

## Frontend applications

The project is organized as multiple independently built React applications. WordPress pages provide mounting points through shortcodes, while Vite produces the JavaScript and CSS assets for each application.

## Request flow

1. A WordPress page renders a shortcode and its React mount element.
2. The custom plugin enqueues the corresponding Vite-built JavaScript and CSS.
3. The React application requests cart or product information from WooCommerce / custom WordPress REST routes.
4. During checkout, the browser uses Square Web Payments SDK to tokenize payment details.
5. The payment token is sent to the WordPress backend, which performs the server-side payment operation using protected credentials.

## Runtime configuration

The original site injects runtime configuration (such as REST URLs, WordPress nonces, Square application/location identifiers, and a Mapbox public token) into frontend globals. Production values are intentionally excluded from this portfolio draft.

## Scope

This repository currently contains selected frontend source and build configuration. The production PHP plugin is not included in this first sanitized draft; it requires a separate review before any backend source is published.


## WordPress plugin layer

The original plugin uses a central loader to include ten shortcode modules, eight REST route modules, UI components, and a shipment-tracking synchronization module. Its Vite helper discovers the latest generated JavaScript and CSS entry files in each app's build directory and enqueues them in WordPress. Sanitized illustrative examples are provided under `wordpress/examples/`; production PHP handlers are intentionally omitted.
