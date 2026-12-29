<?php
/** Illustrative shortcode-to-React mount point. */
if (!defined('ABSPATH')) {
    exit;
}

function portfolio_cart_shortcode(): string {
    portfolio_enqueue_vite_app('cart');

    return '<div id="portfolio-cart-root" data-app="cart"></div>';
}
add_shortcode('portfolio_cart', 'portfolio_cart_shortcode');
