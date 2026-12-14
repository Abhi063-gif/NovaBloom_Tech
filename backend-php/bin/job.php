<?php
declare(strict_types=1);

// Runs queued background jobs (emails, audits) in their own process. Started by the API, never by a browser.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../src/app.php';

$dir = realpath(NB_ROOT . '/storage/jobs');
$file = realpath((string) ($argv[1] ?? ''));
if ($dir === false || $file === false || !str_starts_with($file, $dir . DIRECTORY_SEPARATOR)) exit(1);
$jobs = json_decode((string) file_get_contents($file), true);
@unlink($file);
if (!is_array($jobs)) exit(1);
set_time_limit(120);
$GLOBALS['nb_after'] = $jobs;
drain_jobs();
