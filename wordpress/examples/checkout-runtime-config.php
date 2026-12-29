<?php
/**
 * Illustrative frontend runtime configuration for the portfolio checkout.
 *
 * This example exposes only browser-appropriate identifiers and a REST nonce.
 * NEVER include a Square access token, private API key, or database credential.
 */
if (!defined('ABSPATH')) {
    exit;
}

function portfolio_checkout_enqueue_sdk(): void {
    $environment = defined('SQUARE_ENVIRONMENT')
        ? strtolower((string) SQUARE_ENVIRONMENT)
        : 'sandbox';

    $square_sdk_url = ($environment === 'production')
        ? 'https://web.squarecdn.com/v1/square.js'
        : 'https://sandbox.web.squarecdn.com/v1/square.js';

    wp_enqueue_script(
        'portfolio-square-web-payments-sdk',
        $square_sdk_url,
        [],
        null,
        true
    );
}

function portfolio_checkout_runtime_config(): string {
    $config = [
        // Replace this example route with an implemented endpoint on a local test site.
        'restUrl'          => esc_url_raw(rest_url('portfolio-demo/v1/payment')),
        'wpNonce'          => wp_create_nonce('wp_rest'),
        'squareAppId'      => defined('SQUARE_APPLICATION_ID') ? (string) SQUARE_APPLICATION_ID : '',
        'squareLocationId' => defined('SQUARE_LOCATION_ID') ? (string) SQUARE_LOCATION_ID : '',
        'environment'      => defined('SQUARE_ENVIRONMENT') ? strtolower((string) SQUARE_ENVIRONMENT) : 'sandbox',
        'mapboxToken'      => defined('MAPBOX_PUBLIC_TOKEN') ? (string) MAPBOX_PUBLIC_TOKEN : '',
    ];

    return '<script>window.PORTFOLIO_CHECKOUT = ' . wp_json_encode($config) . ';</script>';
}

// Call portfolio_checkout_enqueue_sdk() when rendering the checkout shortcode.
// Include portfolio_checkout_runtime_config() before the React mount element.
