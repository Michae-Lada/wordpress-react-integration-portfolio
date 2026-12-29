<?php
/**
 * Illustrative WordPress/Vite integration example.
 * Rewritten for this portfolio; not copied as a production plugin.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Only allow application directories explicitly registered by the plugin.
 * This prevents an arbitrary shortcode parameter from becoming a filesystem path.
 */
function portfolio_vite_apps(): array {
    return [
        'cart'        => 'cart',
        'checkout'    => 'checkout',
        'navigation'  => 'navigation',
        'destinations'=> 'destinations',
    ];
}

/** Locate the newest generated Vite entry asset for an approved app. */
function portfolio_find_vite_asset(string $app, string $extension) {
    $apps = portfolio_vite_apps();

    if (!isset($apps[$app]) || !in_array($extension, ['js', 'css'], true)) {
        return false;
    }

    $app_dir = plugin_dir_path(__FILE__) . '../../frontend/' . $apps[$app] . '/dist/assets/';
    $app_dir = wp_normalize_path($app_dir);

    if (!is_dir($app_dir)) {
        return false;
    }

    $matches = glob($app_dir . 'index-*.' . $extension);
    if (!$matches) {
        return false;
    }

    usort($matches, static function ($left, $right) {
        return filemtime($right) <=> filemtime($left);
    });

    return $matches[0];
}

/** Enqueue the selected app's latest JavaScript and CSS build. */
function portfolio_enqueue_vite_app(string $app): bool {
    $apps = portfolio_vite_apps();
    if (!isset($apps[$app])) {
        return false;
    }

    $js_file  = portfolio_find_vite_asset($app, 'js');
    $css_file = portfolio_find_vite_asset($app, 'css');

    // In a real plugin, keep the asset URL mapping alongside the plugin's
    // actual directory layout. This example focuses on the discovery pattern.
    $asset_url = plugin_dir_url(__FILE__) . '../../frontend/' . $apps[$app] . '/dist/assets/';

    if ($css_file) {
        wp_enqueue_style(
            'portfolio-' . $app . '-style',
            $asset_url . basename($css_file),
            [],
            (string) filemtime($css_file)
        );
    }

    if ($js_file) {
        wp_enqueue_script(
            'portfolio-' . $app . '-module',
            $asset_url . basename($js_file),
            [],
            (string) filemtime($js_file),
            true
        );
    }

    return (bool) $js_file;
}
