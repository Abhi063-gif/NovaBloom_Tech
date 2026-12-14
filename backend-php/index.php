<?php
declare(strict_types=1);

// NovaBloom API (PHP). Every request is routed here by .htaccess (or by `php -S` for local development).
require __DIR__ . '/src/app.php';

header_remove('X-Powered-By');
foreach ([
    "Content-Security-Policy: default-src 'none'; frame-ancestors 'none'",
    'Cross-Origin-Opener-Policy: same-origin',
    'Cross-Origin-Resource-Policy: same-origin',
    'Origin-Agent-Cluster: ?1',
    'Referrer-Policy: no-referrer',
    'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    'X-Content-Type-Options: nosniff',
    'X-DNS-Prefetch-Control: off',
    'X-Download-Options: noopen',
    'X-Frame-Options: SAMEORIGIN',
    'X-Permitted-Cross-Domain-Policies: none',
    'X-XSS-Protection: 0',
] as $h) header($h);

ob_start();
try {
    if (strlen(config()['jwtSecret']) < 32) {
        error_log('JWT_SECRET must be set to at least 32 characters (see .env.example).');
        fail(500, 'Something went wrong');
    }
    dispatch();
} catch (Halt) {
    // Response already written.
} catch (Throwable $e) {
    error_log('NovaBloom API error: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    while (ob_get_level() > 1) ob_end_clean();
    ob_clean();
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"error":"Something went wrong"}';
}

// Audit trail for every admin change (logged with its final status code).
if (!empty($GLOBALS['nb_log']) && isset($GLOBALS['nb_auth'])) {
    $path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
    $at = strpos($path, '/api/');
    log_action($GLOBALS['nb_auth']['id'], method(), $at === false ? $path : substr($path, $at), http_response_code() ?: 200);
}

// Send the response now; emails and audits then run without making the visitor wait.
if (!empty($GLOBALS['nb_after'])) {
    header('Content-Length: ' . ob_get_length());
    header('Connection: close');
}
ob_end_flush();
flush();
run_after_response();
