# WordPress integration examples

This directory contains **sanitized, illustrative examples** based on the architecture of the original project. These files are rewritten for a public portfolio and are not a copy of the production plugin. They demonstrate the integration pattern; they are not a complete drop-in plugin.

## Architecture confirmed in the source project

The original custom plugin is organized around a central loader and separate modules for shortcodes, REST routes, UI components, and shipment-tracking synchronization. The source archive contains ten shortcode modules and eight REST route modules. The four React source applications included in this portfolio draft are Cart, Checkout, Navigation, and Destinations.

The original Vite helper discovers generated `index-*.js` and `index-*.css` files in each application's `dist/assets` directory, chooses the most recently modified file, and enqueues it in WordPress. A script-loader filter marks selected application scripts as ES modules.

## Examples

- `examples/vite-assets.php` — allowlisted asset discovery and enqueueing pattern.
- `examples/shortcode-mount.php` — a shortcode that creates a React mount element.
- `examples/module-script-filter.php` — marks selected handles as ES modules.

## Deliberate exclusions

The production REST handlers, checkout/payment handler, tracking integration, site-specific product data, production page IDs, customer/order details, and private configuration are not included. Payment processing should only be represented in documentation until the backend has received a dedicated security review.
