<?php
/** Mark the portfolio's Vite entry handles as native JavaScript modules. */
if (!defined('ABSPATH')) {
    exit;
}

add_filter('script_loader_tag', function ($tag, $handle, $src) {
    $module_handles = [
        'portfolio-cart-module',
        'portfolio-checkout-module',
        'portfolio-navigation-module',
        'portfolio-destinations-module',
    ];

    if (in_array($handle, $module_handles, true)) {
        return '<script type="module" src="' . esc_url($src) . '"></script>';
    }

    return $tag;
}, 10, 3);
