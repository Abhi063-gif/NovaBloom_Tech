<?php
declare(strict_types=1);

// Sends one test email to ADMIN_ALERT_EMAIL with the SMTP settings in .env:  php bin/mail-test.php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../src/app.php';

$c = config();
if ($c['smtp']['host'] === '') { fwrite(STDERR, "SMTP_HOST is not set in .env\n"); exit(1); }
try {
    send_mail($c['adminEmail'], 'NovaBloom SMTP test', "SMTP is working. Sent from {$c['mailFrom']} via {$c['smtp']['host']}:{$c['smtp']['port']}.");
    echo "Test email sent to {$c['adminEmail']}\n";
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
