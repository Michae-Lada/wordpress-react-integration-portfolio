# WordPress integration

## Confirmed implementation pattern

The production plugin uses a central PHP loader to include distinct modules for shortcodes, REST API routes, UI components, and shipment-tracking synchronization. The shortcode modules return mount elements for independently built React applications.

The asset helper searches each application's `dist/assets` folder for Vite-generated `index-*.js` and `index-*.css` files, selects the newest by modification time, and enqueues them with a file-modification timestamp as the version. The plugin also uses WordPress's `script_loader_tag` filter to add `type="module"` to selected React entry scripts.

The public example code in `wordpress/examples/` is a rewritten demonstration of this pattern. It uses neutral names and an application allowlist. It is not the original production implementation and has not been tested as a complete plugin.

## Backend responsibilities visible in the source

The production plugin includes custom REST route modules for cart operations, product/catalog data, checkout, and order summary. WooCommerce is used for cart and order data. The checkout handler obtains the order total and currency from the server-side WooCommerce order, sends a payment request to Square using a server-side credential, and checks the returned payment status, amount, and currency before calling WooCommerce's payment-completion method.

This portfolio intentionally does not include the production payment handler or working payment endpoint. Do not put Square access tokens or other private credentials in frontend code, source control, screenshots, or sample configuration.

## Scope and verification

The current draft is a documentation and source-selection exercise. Before public release, run each frontend build, review third-party licenses, check all remaining strings and assets for production references, and conduct a dedicated security review of the backend routes and payment lifecycle.
