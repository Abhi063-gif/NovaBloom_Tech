<?php
declare(strict_types=1);

/** Reads backend-php/.env (KEY=value lines) into the environment once. Real environment variables win. */
function nb_load_env(string $file): void
{
    if (!is_file($file)) return;
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) continue;
        [$k, $v] = array_map('trim', explode('=', $line, 2));
        if (strlen($v) >= 2 && ($v[0] === '"' || $v[0] === "'") && $v[-1] === $v[0]) $v = substr($v, 1, -1);
        if (getenv($k) === false) putenv("$k=$v");
    }
}

function env(string $key, string $default = ''): string
{
    $v = getenv($key);
    return $v === false || $v === '' ? $default : $v;
}

nb_load_env(dirname(__DIR__) . '/.env');

const NB_ROOT = __DIR__ . '/..';

function config(): array
{
    static $c = null;
    if ($c !== null) return $c;
    $c = [
        'production' => env('APP_ENV', 'production') === 'production',
        'trustProxy' => (int) env('TRUST_PROXY', '1'),
        'jwtSecret' => env('JWT_SECRET'),
        'siteUrl' => rtrim(env('SITE_URL', 'http://localhost:3000'), '/'),
        'db' => [
            'host' => env('DB_HOST', '127.0.0.1'), 'port' => (int) env('DB_PORT', '3306'),
            'user' => env('DB_USER'), 'password' => env('DB_PASSWORD'), 'name' => env('DB_NAME', 'novabloom'),
            'ssl' => env('DB_SSL') === 'true',
        ],
        'smtp' => ['host' => env('SMTP_HOST'), 'port' => (int) env('SMTP_PORT', '587'), 'user' => env('SMTP_USER'), 'pass' => env('SMTP_PASS')],
        'mailFrom' => env('MAIL_FROM', 'admin@novabloomtech.in'),
        'adminEmail' => env('ADMIN_ALERT_EMAIL', 'admin@novabloomtech.in'),
        'uploadDir' => env('UPLOAD_DIR', NB_ROOT . '/storage/uploads'),
        'uploadStorage' => env('UPLOAD_STORAGE') === 'db' ? 'db' : 'folder',
        'formRateLimit' => (int) env('FORM_RATE_LIMIT', '8'),
        'loginRateLimit' => (int) env('LOGIN_RATE_LIMIT', '10'),
    ];
    return $c;
}
