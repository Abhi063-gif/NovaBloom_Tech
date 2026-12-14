<?php
declare(strict_types=1);

// Sets up the database: tables, starter content (only where empty) and the first admin account.
// Run once from SSH:  php bin/install.php        (add --demo-editor for the test editor account)
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../src/app.php';

$pdo = db();
echo "Tables ready.\n";

$seed = json_decode((string) file_get_contents(__DIR__ . '/../src/seed.json'), true);
$keyed = ['services' => 'slug', 'packages' => 'slug', 'portfolio' => 'slug', 'blog_posts' => 'slug', 'testimonials' => 'client_name'];
foreach ($seed as $table => $rows) {
    if ($table === 'settings' || !isset(TABLES[$table])) continue;
    $empty = !$pdo->query("SELECT 1 FROM `$table` LIMIT 1")->fetchColumn();
    $added = 0;
    foreach ($rows as $row) {
        if (isset($keyed[$table])) { if (store_find($table, $keyed[$table], $row[$keyed[$table]])) continue; }
        elseif (!$empty) break;
        store_create($table, $row);
        $added++;
    }
    echo "$table: $added added\n";
}

$s = settings_get();
if (!$s) settings_set($seed['settings']);
$fixes = [];
if (($s['public_email'] ?? '') === 'hello@novabloom.com') $fixes['public_email'] = 'admin@novabloomtech.in';
foreach (['phone', 'whatsapp'] as $k) if (($s[$k] ?? '') === '+00 000 000 0000') $fixes[$k] = '+91 628 453 3286; +91 708 718 5027';
if ($fixes) settings_set($fixes);
echo "Settings ready.\n";

$email = strtolower(trim(env('SEED_ADMIN_EMAIL', 'admin@novabloomtech.in')));
$password = env('SEED_ADMIN_PASSWORD');
if (store_find('users', 'email', $email)) {
    echo "Admin $email already exists.\n";
} elseif (strlen($password) < 11) {
    fwrite(STDERR, "Set SEED_ADMIN_PASSWORD (11+ characters) in .env, run again, then remove it from .env.\n");
    exit(1);
} else {
    store_create('users', ['full_name' => 'Admin', 'email' => $email, 'password_hash' => password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]), 'role' => 'admin', 'status' => 'active']);
    echo "Admin $email created. Remove SEED_ADMIN_PASSWORD from .env now.\n";
}
if (in_array('--demo-editor', $argv, true) && !store_find('users', 'email', 'editor@novabloom.example')) {
    store_create('users', ['full_name' => 'Demo Editor', 'email' => 'editor@novabloom.example', 'password_hash' => password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]), 'role' => 'editor', 'status' => 'active']);
    echo "Demo editor created.\n";
}
