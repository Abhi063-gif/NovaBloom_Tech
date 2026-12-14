<?php
declare(strict_types=1);

/** Thrown to stop a handler once its response is written. */
final class Halt extends Exception {}

const COOKIE = 'nb_session';

function respond(int $status, $data = null): never
{
    http_response_code($status);
    if ($data !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    throw new Halt();
}

function fail(int $status, string $error, ?array $fields = null): never
{
    respond($status, $fields === null ? ['error' => $error] : ['error' => $error, 'fields' => $fields]);
}

function method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function raw_body(): string
{
    static $raw = null;
    return $raw ??= (string) file_get_contents('php://input');
}

function content_type(): string
{
    return strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '')[0]));
}

/** The JSON request body (max 100 KB). Anything that is not JSON reads as an empty object. */
function body(): array
{
    static $parsed = null;
    if ($parsed !== null) return $parsed;
    $type = content_type();
    if ($type !== 'application/json' && !str_ends_with($type, '+json')) return $parsed = [];
    $raw = raw_body();
    if (strlen($raw) > 100 * 1024) fail(413, 'Request is too large.');
    if (trim($raw) === '') return $parsed = [];
    $v = json_decode($raw, true);
    if (!is_array($v)) fail(400, 'Invalid JSON');
    return $parsed = $v;
}

/** The visitor's IP. TRUST_PROXY says how many proxies (the website, a load balancer) sit in front of this API. */
function client_ip(): string
{
    $chain = [$_SERVER['REMOTE_ADDR'] ?? ''];
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if ($xff !== '') foreach (array_reverse(array_map('trim', explode(',', $xff))) as $a) $chain[] = $a;
    return (string) $chain[min(max(0, config()['trustProxy']), count($chain) - 1)];
}

/** Fixed-window rate limit stored in MySQL, shared by every PHP worker. */
function rate_limit(string $name, int $limit, int $windowSeconds, string $message = 'Too many requests. Try again shortly.'): void
{
    $now = time();
    $bucket = substr($name . '|' . client_ip(), 0, 120);
    $old = $now - $windowSeconds;
    db()->prepare('INSERT INTO rate_limits (bucket, window_start, hits) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE hits = IF(window_start <= ?, 1, hits + 1), window_start = IF(window_start <= ?, VALUES(window_start), window_start)')
        ->execute([$bucket, $now, $old, $old]);
    $s = db()->prepare('SELECT hits FROM rate_limits WHERE bucket = ?');
    $s->execute([$bucket]);
    if (random_int(1, 200) === 1) db()->prepare('DELETE FROM rate_limits WHERE window_start < ?')->execute([$now - 86400]);
    if ((int) $s->fetchColumn() > $limit) fail(429, $message);
}

function form_limit(): void { rate_limit('form', config()['formRateLimit'], 60); }
function login_limit(): void { rate_limit('login', config()['loginRateLimit'], 900, 'Too many attempts. Try again later.'); }

// ---- Signed session token (JWT, HS256) ----
function b64url(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64url_decode(string $s): string { return (string) base64_decode(strtr($s, '-_', '+/'), true); }

function jwt_sign(array $payload, int $ttl): string
{
    $now = time();
    $head = b64url((string) json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $body = b64url((string) json_encode($payload + ['iat' => $now, 'exp' => $now + $ttl]));
    return "$head.$body." . b64url(hash_hmac('sha256', "$head.$body", config()['jwtSecret'], true));
}

function jwt_verify(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$head, $body, $sig] = $parts;
    $h = json_decode(b64url_decode($head), true);
    if (!is_array($h) || ($h['alg'] ?? '') !== 'HS256') return null;
    if (!hash_equals(b64url(hash_hmac('sha256', "$head.$body", config()['jwtSecret'], true)), $sig)) return null;
    $p = json_decode(b64url_decode($body), true);
    if (!is_array($p) || !isset($p['id'], $p['exp']) || (int) $p['exp'] < time()) return null;
    return $p;
}

function set_session_cookie(string $value, int $maxAge): void
{
    setcookie(COOKIE, $value, ['expires' => $maxAge > 0 ? time() + $maxAge : 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => config()['production']]);
}

// ---- Work that runs after the visitor already has the response (emails, audits) ----
// Jobs are plain data (name + arguments) so they can also be handed to a separate process.
function after_response(string $job, array $args): void
{
    $GLOBALS['nb_after'][] = [$job, $args];
}

/** Runs queued jobs until the queue is empty (a job may queue more: an audit queues its email). */
function drain_jobs(): void
{
    while ($j = array_shift($GLOBALS['nb_after'])) {
        try { run_job($j[0], $j[1]); } catch (Throwable $e) { error_log('Background job failed: ' . $e->getMessage()); }
    }
}

/**
 * Hands the jobs to a detached `php bin/job.php` process. Used only where the host cannot release the visitor
 * early (PHP's built-in development server has ONE worker, so slow emails/audits would freeze every other request).
 */
function spawn_worker(array $jobs): bool
{
    $dir = NB_ROOT . '/storage/jobs';
    if (!function_exists('popen') || (!is_dir($dir) && !@mkdir($dir, 0750, true))) return false;
    $file = $dir . '/' . bin2hex(random_bytes(8)) . '.json';
    if (file_put_contents($file, json_encode($jobs)) === false) return false;
    $flags = '';
    foreach (['curl.cainfo', 'openssl.cafile'] as $ini) if (ini_get($ini)) $flags .= ' -d ' . escapeshellarg($ini . '=' . ini_get($ini));
    $cmd = escapeshellarg(PHP_BINARY) . $flags . ' ' . escapeshellarg(NB_ROOT . '/bin/job.php') . ' ' . escapeshellarg($file);
    $h = @popen(DIRECTORY_SEPARATOR === '\\' ? 'start /B "" ' . $cmd : $cmd . ' > /dev/null 2>&1 &', 'r');
    if ($h === false) { @unlink($file); return false; }
    pclose($h);
    return true;
}

function run_after_response(): void
{
    if (empty($GLOBALS['nb_after'])) return;
    ignore_user_abort(true);
    set_time_limit(120);
    $finish = function_exists('litespeed_finish_request') ? 'litespeed_finish_request' : (function_exists('fastcgi_finish_request') ? 'fastcgi_finish_request' : null);
    if ($finish === null && PHP_SAPI === 'cli-server' && spawn_worker($GLOBALS['nb_after'])) return;
    if ($finish !== null) $finish();
    else { while (ob_get_level() > 0) ob_end_flush(); flush(); }
    drain_jobs();
}
