<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/http.php';
require_once __DIR__ . '/validate.php';
require_once __DIR__ . '/mailer.php';
require_once __DIR__ . '/emails.php';
require_once __DIR__ . '/audit.php';
require_once __DIR__ . '/uploads.php';

/** Admin resources: URL segment => table, who may read and write. Editors manage content only. */
const RESOURCES = [
    'leads' => ['table' => 'leads', 'read' => ['admin', 'editor'], 'write' => ['admin'], 'status' => ['new', 'contacted', 'won', 'lost']],
    'audits' => ['table' => 'audit_requests', 'read' => ['admin', 'editor'], 'write' => ['admin'], 'status' => ['queued', 'done', 'failed']],
    'services' => ['table' => 'services', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'faqs' => ['table' => 'faqs', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'numbers' => ['table' => 'stats', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'team' => ['table' => 'team_members', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'jobs' => ['table' => 'jobs', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'lists' => ['table' => 'list_items', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'packages' => ['table' => 'packages', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'projects' => ['table' => 'portfolio', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'reviews' => ['table' => 'testimonials', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor']],
    'posts' => ['table' => 'blog_posts', 'read' => ['admin', 'editor'], 'write' => ['admin', 'editor'], 'status' => ['published', 'draft', 'hidden']],
    'subscribers' => ['table' => 'newsletter_subscribers', 'read' => ['admin'], 'write' => ['admin'], 'hidden' => ['token']],
    'users' => ['table' => 'users', 'read' => ['admin'], 'write' => ['admin'], 'hidden' => ['password_hash', 'reset_token', 'reset_expires'], 'status' => ['active', 'hidden']],
];
const USER_SECRETS = ['password_hash', 'reset_token', 'reset_expires'];
const SETTING_KEYS = ['site_name', 'tagline', 'public_email', 'phone', 'whatsapp', 'booking_link', 'notify_leads', 'notify_audits', 'auto_reply', 'maintenance_mode'];
const FLAGS = ['notify_leads', 'notify_audits', 'auto_reply', 'maintenance_mode'];
const PUBLIC_KEYS = ['site_name', 'tagline', 'public_email', 'phone', 'whatsapp', 'booking_link', 'maintenance_mode'];
const SESSION_TTL = 8 * 3600;

function clean(array $row, array $hidden = []): array
{
    return array_diff_key($row, array_flip($hidden));
}

function token(int $bytes = 24): string
{
    return bin2hex(random_bytes($bytes));
}

/** Audit trail: who changed what, when and from where. Never stores request bodies or passwords; a failed write never blocks the request. */
function log_action(?int $userId, string $action, string $resource, int $status): void
{
    try { store_create('admin_log', ['user_id' => $userId, 'action' => $action, 'resource' => mb_substr($resource, 0, 190), 'status_code' => $status, 'ip' => substr(client_ip(), 0, 64)]); } catch (Throwable) {}
}

/** The signed-in user ['id', 'role'], or a 401. Role and status are read from the database on every request. */
function require_auth(): array
{
    $p = jwt_verify((string) ($_COOKIE[COOKIE] ?? ''));
    $user = $p ? store_get('users', (int) $p['id']) : null;
    if (!$user || $user['status'] !== 'active') fail(401, 'Not signed in');
    return $GLOBALS['nb_auth'] = ['id' => (int) $user['id'], 'role' => $user['role']];
}

/** Runs the SEO/AEO audit for a queued request, stores the report and emails it to the requester. */
function process_audit(int $id): ?array
{
    $row = store_get('audit_requests', $id);
    if (!$row) return null;
    $GLOBALS['nb_deadline'] = microtime(true) + 25; // one audit may never hold a worker longer than this
    try {
        $report = run_audit((string) $row['website_url']);
        $done = store_update('audit_requests', $id, ['status' => 'done', 'score' => $report['score'], 'report' => json_encode($report, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 'report_token' => $row['report_token'] ?: token(), 'finished_at' => gmdate('Y-m-d H:i:s')]);
        notify((string) $row['email'], "Your SEO & AEO audit: {$report['score']}/100", report_email_text((string) $row['name'], $report), audit_report_email((string) $row['name'], $report, config()['siteUrl'] . '/audit/' . ($done['report_token'] ?? $row['report_token'])));
        return $done;
    } catch (Throwable $e) {
        return store_update('audit_requests', $id, ['status' => 'failed', 'report' => json_encode(['error' => $e->getMessage() ?: 'Audit failed']), 'finished_at' => gmdate('Y-m-d H:i:s')]);
    } finally {
        unset($GLOBALS['nb_deadline']);
    }
}

/** A queued background job (see after_response). */
function run_job(string $job, array $args): void
{
    if ($job === 'mail') send_mail(...$args);
    elseif ($job === 'audit') process_audit((int) $args[0]);
}

function iso_day($v): string
{
    $t = is_string($v) ? strtotime($v) : false;
    return $t === false ? '' : gmdate('Y-m-d', $t);
}

function csv_cell($v): string
{
    $t = $v === null ? '' : (is_bool($v) ? ($v ? 'true' : 'false') : (string) $v);
    if (preg_match('/^[=+\-@\t\r]/', $t)) $t = "'$t";
    return '"' . str_replace('"', '""', $t) . '"';
}

/** Matches "/a/:x/b" against the path segments; returns the captured values or null. */
function route(string $pattern, array $segs): ?array
{
    $p = explode('/', trim($pattern, '/'));
    if (count($p) !== count($segs)) return null;
    $out = [];
    foreach ($p as $i => $part) {
        if ($part !== '' && $part[0] === ':') $out[substr($part, 1)] = $segs[$i];
        elseif ($part !== $segs[$i]) return null;
    }
    return $out;
}

function dispatch(): void
{
    $m = method();
    $path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $at = strpos($path, '/api/');
    $path = $at === false ? $path : substr($path, $at);
    $segs = array_map('rawurldecode', explode('/', trim($path, '/')));

    // CSRF: the session cookie is SameSite=Strict and every state-changing request must carry this custom header.
    if (!in_array($m, ['GET', 'HEAD', 'OPTIONS'], true) && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'novabloom') fail(403, 'Missing CSRF header');
    $get = in_array($m, ['GET', 'HEAD'], true);

    if ($segs[0] !== 'api') fail(404, 'Not found');

    // ---- Uploaded images (public, immutable, never executed) ----
    if ($get && ($p = route('api/uploads/:name', $segs))) {
        $data = upload_get($p['name']);
        if ($data === null) fail(404, 'Not found');
        header('Content-Type: ' . mime_for($p['name']));
        header('Cache-Control: public, max-age=31536000, immutable');
        header('Cross-Origin-Resource-Policy: same-site');
        http_response_code(200);
        echo $data;
        throw new Halt();
    }
    if ($get && route('api/health', $segs) !== null) respond(200, ['ok' => true]);

    // ---- Public forms ----
    if ($m === 'POST' && route('api/leads', $segs) !== null) {
        form_limit();
        $c = check(body())->str('name', 120, 1)->email('email')->str('phone', 40, 0, true)->str('company', 120, 0, true)->str('source', 190, 0, true)
            ->str('service', 80, 0, true)->str('budget', 80, 0, true)->str('message', 4000, 1);
        $bot = $c->honeypot();
        $d = $c->done();
        if ($bot) respond(201, ['ok' => true]);
        $lead = store_create('leads', $d + ['status' => 'new']);
        $cfg = settings_get();
        if (($cfg['notify_leads'] ?? '') !== '0') notify(config()['adminEmail'], "New lead: {$d['name']}", "{$d['name']} <{$d['email']}>\n{$d['service']} · {$d['budget']}\n\n{$d['message']}", lead_alert_email($d), $d['email']);
        if (($cfg['auto_reply'] ?? '') !== '0') notify($d['email'], 'We got your message', "Hi {$d['name']}, thanks for contacting NovaBloom. We reply within one business day.", lead_reply_email($d['name']));
        respond(201, ['ok' => true, 'id' => $lead['id']]);
    }
    if ($m === 'POST' && route('api/audits', $segs) !== null) {
        form_limit();
        $c = check(body())->url('website_url')->email('email')->str('name', 120, 1);
        $bot = $c->honeypot();
        $d = $c->done();
        if ($bot) respond(201, ['ok' => true]);
        $audit = store_create('audit_requests', $d + ['status' => 'queued', 'report_token' => token()]);
        if ((settings_get()['notify_audits'] ?? '') !== '0') notify(config()['adminEmail'], "New audit request: {$d['website_url']}", "{$d['name']} <{$d['email']}> asked for an audit of {$d['website_url']}");
        $id = (int) $audit['id'];
        after_response('audit', [$id]);
        respond(201, ['ok' => true, 'id' => $id]);
    }
    if ($m === 'POST' && route('api/subscribers', $segs) !== null) {
        form_limit();
        $c = check(body())->email('email');
        $bot = $c->honeypot();
        $d = $c->done();
        if ($bot) respond(201, ['ok' => true]);
        $email = strtolower($d['email']);
        if (!store_find('newsletter_subscribers', 'email', $email)) {
            $t = token();
            store_create('newsletter_subscribers', ['email' => $email, 'confirmed' => 0, 'token' => $t, 'unsub_token' => token(), 'status' => 'active']);
            $url = config()['siteUrl'] . "/subscribe/confirm?token=$t";
            notify($email, 'Confirm your NovaBloom subscription', "Confirm here: $url", subscribe_confirm_email($url));
        }
        respond(201, ['ok' => true]);
    }
    if ($m === 'POST' && route('api/subscribers/confirm', $segs) !== null) {
        form_limit();
        $t = is_string(body()['token'] ?? null) ? body()['token'] : '';
        $sub = $t !== '' ? store_find('newsletter_subscribers', 'token', $t) : null;
        if (!$sub) fail(404, 'Invalid or expired link.');
        store_update('newsletter_subscribers', (int) $sub['id'], ['confirmed' => 1, 'token' => '']);
        respond(200, ['ok' => true]);
    }
    // One-click unsubscribe: the link in every newsletter carries this private token.
    if ($m === 'POST' && route('api/subscribers/unsubscribe', $segs) !== null) {
        form_limit();
        $t = is_string(body()['token'] ?? null) ? body()['token'] : '';
        $sub = strlen($t) >= 16 ? store_find('newsletter_subscribers', 'unsub_token', $t) : null;
        if (!$sub) fail(404, 'This unsubscribe link is not valid.');
        store_remove('newsletter_subscribers', (int) $sub['id']);
        respond(200, ['ok' => true]);
    }
    // The visitor's own audit report, reachable only with the private token from their email.
    if ($get && ($p = route('api/public/audit/:token', $segs))) {
        $row = strlen($p['token']) >= 16 ? store_find('audit_requests', 'report_token', $p['token']) : null;
        if (!$row || $row['status'] !== 'done' || !$row['report']) fail(404, 'Report not found.');
        header('X-Robots-Tag: noindex, nofollow');
        respond(200, ['url' => $row['website_url'], 'name' => $row['name'], 'score' => $row['score'], 'created_at' => $row['created_at'], 'report' => json_decode((string) $row['report'], true)]);
    }

    // ---- Public content ----
    if ($get && route('api/public/content', $segs) !== null) {
        $shown = function (string $t): array {
            $rows = array_values(array_filter(store_list($t), fn ($r) => (int) $r['visible'] === 1));
            usort($rows, fn ($a, $b) => (int) $a['display_order'] <=> (int) $b['display_order']);
            return $rows;
        };
        $settings = array_intersect_key(settings_get(), array_flip(PUBLIC_KEYS));
        header('Cache-Control: public, max-age=30');
        respond(200, [
            'services' => $shown('services'), 'packages' => $shown('packages'), 'faqs' => $shown('faqs'), 'stats' => $shown('stats'),
            'team' => $shown('team_members'), 'jobs' => $shown('jobs'), 'lists' => $shown('list_items'),
            'projects' => array_values(array_filter(store_list('portfolio'), fn ($r) => (int) $r['published'] === 1)),
            'posts' => array_values(array_filter(store_list('blog_posts'), fn ($r) => $r['status'] === 'published')),
            'testimonials' => array_values(array_filter(store_list('testimonials'), fn ($r) => (int) $r['visible'] === 1)),
            'settings' => (object) $settings,
        ]);
    }
    if ($m === 'POST' && route('api/public/track', $segs) !== null) {
        rate_limit('track', 120, 60);
        $p = is_string(body()['path'] ?? null) ? body()['path'] : '';
        if (str_starts_with($p, '/') && mb_strlen($p) <= 190 && !str_starts_with($p, '/admin') && !str_starts_with($p, '/api')) track_view(explode('?', $p)[0]);
        respond(204);
    }
    if ($get && route('api/public/posts', $segs) !== null) respond(200, array_values(array_filter(store_list('blog_posts'), fn ($r) => $r['status'] === 'published')));
    if ($get && route('api/public/testimonials', $segs) !== null) respond(200, array_values(array_filter(store_list('testimonials'), fn ($r) => (int) $r['visible'] === 1)));

    // ---- Auth ----
    if ($m === 'POST' && route('api/auth/login', $segs) !== null) {
        login_limit();
        $d = check(body())->email('email', 100000)->str('password', 200, 1, false, false)->done();
        $email = strtolower($d['email']);
        $user = store_find('users', 'email', $email);
        $ok = password_verify($d['password'], (string) ($user['password_hash'] ?? '$2y$10$zK0lqrA99GGOMbu3jir9x.7x6bRf59Fiiq4KjqMMYIPx6k4Hz/tCK'));
        if (!$user || !$ok || $user['status'] !== 'active') {
            log_action(null, 'LOGIN_FAILED', $email, 401);
            fail(401, 'Email or password is incorrect.');
        }
        log_action((int) $user['id'], 'LOGIN', 'auth', 200);
        set_session_cookie(jwt_sign(['id' => (int) $user['id'], 'role' => $user['role']], SESSION_TTL), SESSION_TTL);
        respond(200, ['ok' => true, 'user' => clean($user, USER_SECRETS)]);
    }
    if ($m === 'POST' && route('api/auth/forgot', $segs) !== null) {
        login_limit();
        $d = check(body())->email('email', 100000)->done();
        $user = store_find('users', 'email', strtolower($d['email']));
        if ($user && $user['status'] === 'active') {
            $t = token(32);
            store_update('users', (int) $user['id'], ['reset_token' => hash('sha256', $t), 'reset_expires' => (int) (microtime(true) * 1000) + 3600_000]);
            notify((string) $user['email'], 'Reset your NovaBloom admin password', 'Reset your password (valid for 1 hour): ' . config()['siteUrl'] . "/admin/reset?token=$t\n\nIf you did not ask for this, ignore this email.");
        }
        respond(200, ['ok' => true]);
    }
    if ($m === 'POST' && route('api/auth/reset', $segs) !== null) {
        login_limit();
        $d = check(body())->str('token', 100, 20, false, false)->str('password', 200, 10, false, false)->done();
        $user = store_find('users', 'reset_token', hash('sha256', $d['token']));
        if (!$user || (int) $user['reset_expires'] < (int) (microtime(true) * 1000)) fail(400, 'This reset link is invalid or has expired.');
        store_update('users', (int) $user['id'], ['password_hash' => password_hash($d['password'], PASSWORD_BCRYPT, ['cost' => 10]), 'reset_token' => '', 'reset_expires' => 0]);
        respond(200, ['ok' => true]);
    }
    if ($m === 'POST' && route('api/auth/logout', $segs) !== null) {
        set_session_cookie('', 0);
        respond(200, ['ok' => true]);
    }
    if ($get && route('api/auth/me', $segs) !== null) {
        $auth = require_auth();
        respond(200, ['user' => clean((array) store_get('users', $auth['id']), USER_SECRETS)]);
    }
    if ($m === 'POST' && route('api/auth/password', $segs) !== null) {
        $auth = require_auth();
        login_limit();
        $d = check(body())->str('current', 200, 1, false, false)->str('next', 200, 10, false, false)->done();
        $user = store_get('users', $auth['id']);
        if (!$user || !password_verify($d['current'], (string) $user['password_hash'])) fail(400, 'Current password is incorrect.', ['current' => 'Current password is incorrect.']);
        store_update('users', (int) $user['id'], ['password_hash' => password_hash($d['next'], PASSWORD_BCRYPT, ['cost' => 10])]);
        respond(200, ['ok' => true]);
    }

    if (($segs[1] ?? '') === 'admin') admin_dispatch($m, array_slice($segs, 2));
    fail(404, 'Not found');
}

function admin_dispatch(string $m, array $segs): void
{
    $auth = require_auth();
    $get = in_array($m, ['GET', 'HEAD'], true);
    if (!$get) $GLOBALS['nb_log'] = true;
    $isAdmin = $auth['role'] === 'admin';

    if ($get && route('log', $segs) !== null) {
        if (!$isAdmin) fail(403, 'Forbidden');
        respond(200, array_slice(store_list('admin_log'), 0, 500));
    }
    if ($m === 'POST' && route('uploads', $segs) !== null) {
        if (!in_array(content_type(), UPLOAD_TYPES, true)) fail(415, 'Upload a PNG, JPG, WebP, AVIF or GIF image.');
        if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_UPLOAD_BYTES) fail(413, 'Request is too large.');
        $data = raw_body();
        if (strlen($data) > MAX_UPLOAD_BYTES) fail(413, 'Request is too large.');
        $saved = save_image($data);
        if (!$saved) fail(422, 'That file is not a valid image under 5 MB.');
        respond(201, $saved);
    }
    if ($get && route('uploads', $segs) !== null) {
        $files = array_map(fn ($f) => $f + ['url' => "/api/uploads/{$f['name']}"], upload_list());
        usort($files, fn ($a, $b) => strcmp($b['uploaded_at'], $a['uploaded_at']));
        respond(200, $files);
    }
    if ($m === 'DELETE' && ($p = route('uploads/:name', $segs))) {
        if (!upload_remove($p['name'])) fail(404, 'Not found');
        respond(200, ['ok' => true]);
    }
    if ($get && route('stats', $segs) !== null) {
        $leads = store_list('leads');
        $by = [];
        foreach ($leads as $l) $by[(string) $l['status']] = ($by[(string) $l['status']] ?? 0) + 1;
        respond(200, ['leads' => count($leads), 'leadsByStatus' => (object) $by, 'audits' => count(store_list('audit_requests')), 'subscribers' => count(store_list('newsletter_subscribers')), 'posts' => count(store_list('blog_posts')), 'mailConfigured' => config()['smtp']['host'] !== '']);
    }
    if ($get && route('analytics', $segs) !== null) {
        $days = min(90, max(7, (int) ($_GET['days'] ?? 0) ?: 28));
        $labels = [];
        for ($i = $days - 1; $i >= 0; $i--) $labels[] = gmdate('Y-m-d', time() - $i * 86400);
        $first = $labels[0];
        $viewsBy = $pages = $leadsBy = $sources = [];
        foreach (view_stats($days) as $v) { $viewsBy[$v['day']] = ($viewsBy[$v['day']] ?? 0) + (int) $v['views']; $pages[$v['path']] = ($pages[$v['path']] ?? 0) + (int) $v['views']; }
        foreach (store_list('leads') as $l) {
            $d = iso_day($l['created_at'] ?? null);
            if ($d >= $first) { $leadsBy[$d] = ($leadsBy[$d] ?? 0) + 1; $src = (string) ($l['source'] ?: 'Direct'); $sources[$src] = ($sources[$src] ?? 0) + 1; }
        }
        $total = array_sum($viewsBy);
        $leadCount = array_sum($leadsBy);
        $recent = fn (string $t) => count(array_filter(store_list($t), fn ($r) => iso_day($r['created_at'] ?? null) >= $first));
        arsort($pages);
        arsort($sources);
        $top = [];
        foreach (array_slice($pages, 0, 8, true) as $path => $n) $top[] = ['path' => (string) $path, 'views' => $n];
        $src = [];
        foreach (array_slice($sources, 0, 6, true) as $s => $n) $src[] = ['source' => (string) $s, 'leads' => $n];
        respond(200, [
            'days' => $days,
            'totals' => ['views' => $total, 'leads' => $leadCount, 'audits' => $recent('audit_requests'), 'subscribers' => $recent('newsletter_subscribers'), 'conversion' => $total ? round($leadCount / $total * 1000) / 10 : 0],
            'series' => array_map(fn ($d) => ['day' => $d, 'views' => $viewsBy[$d] ?? 0, 'leads' => $leadsBy[$d] ?? 0], $labels),
            'topPages' => $top, 'sources' => $src,
        ]);
    }
    if ($get && route('settings', $segs) !== null) respond(200, (object) settings_get());
    if ($m === 'PUT' && route('settings', $segs) !== null) {
        if (!$isAdmin) fail(403, 'Forbidden');
        $d = body();
        if ($d && array_is_list($d)) fail(422, 'Please check the highlighted fields.', ['form' => 'Expected an object']);
        $fields = [];
        foreach ($d as $k => $v) if (!is_string($v) || mb_strlen($v) > 500) $fields[$k] = 'Use text of at most 500 characters';
        if (array_diff(array_keys($d), SETTING_KEYS)) $fields['form'] = 'Unknown setting';
        if ($fields) fail(422, 'Please check the highlighted fields.', $fields);
        foreach (FLAGS as $k) if (isset($d[$k])) $d[$k] = $d[$k] === '1' ? '1' : '0';
        settings_set($d);
        respond(200, ['ok' => true]);
    }

    // ---- Generic resources: /:resource, /:resource/:id, /:resource/export.csv ----
    $def = RESOURCES[$segs[0] ?? ''] ?? null;
    if (!$def) fail(404, 'Unknown resource');
    if (!in_array($auth['role'], $get ? $def['read'] : $def['write'], true)) fail(403, 'Forbidden');
    $hidden = $def['hidden'] ?? [];
    $table = $def['table'];
    $data = body();

    if ($get && ($p = route(':r/export.csv', $segs))) {
        $rows = array_map(fn ($r) => clean($r, [...$hidden, 'report', 'reset_token', 'reset_expires']), store_list($table));
        $cols = [];
        foreach ($rows as $r) foreach (array_keys($r) as $k) $cols[$k] = true;
        $cols = array_keys($cols);
        $lines = [implode(',', array_map('csv_cell', $cols))];
        foreach ($rows as $r) $lines[] = implode(',', array_map(fn ($c) => csv_cell($r[$c] ?? null), $cols));
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="novabloom-' . preg_replace('/[^a-z]/', '', $p['r']) . '.csv"');
        http_response_code(200);
        echo "\u{FEFF}" . implode("\r\n", $lines);
        throw new Halt();
    }
    if ($m === 'POST' && ($p = route('audits/:id/run', $segs))) {
        $id = (int) $p['id'];
        if (!store_get('audit_requests', $id)) fail(404, 'Not found');
        store_update('audit_requests', $id, ['status' => 'queued']);
        respond(200, process_audit($id));
    }
    if ($get && route(':r', $segs) !== null) respond(200, array_map(fn ($r) => clean($r, $hidden), store_list($table)));
    if ($m === 'POST' && route(':r', $segs) !== null) {
        if ($table === 'users') {
            $d = check($data)->str('full_name', 120, 1)->email('email', 100000)->oneOf('role', ['admin', 'editor'])->done();
            $email = strtolower($d['email']);
            if (store_find('users', 'email', $email)) fail(409, 'A user with this email already exists.');
            $temp = b64url(random_bytes(9));
            $row = store_create('users', ['full_name' => $d['full_name'], 'email' => $email, 'role' => $d['role'], 'password_hash' => password_hash($temp, PASSWORD_BCRYPT, ['cost' => 10]), 'status' => 'active']);
            notify($d['email'], 'You are invited to NovaBloom admin', 'Sign in at ' . config()['siteUrl'] . "/admin/login with temporary password: $temp");
            respond(201, clean($row, $hidden));
        }
        if (isset($def['status']) && array_key_exists('status', $data) && !in_array((string) $data['status'], $def['status'], true)) fail(422, 'Invalid status', ['status' => 'Invalid status']);
        if (!pick($table, $data)) fail(422, 'Nothing to save.', ['form' => 'Fill in at least one field.']);
        respond(201, clean(store_create($table, $data), $hidden));
    }
    if ($m === 'PATCH' && ($p = route(':r/:id', $segs))) {
        unset($data['password_hash'], $data['token'], $data['reset_token'], $data['reset_expires']);
        if (isset($def['status']) && array_key_exists('status', $data) && !in_array((string) $data['status'], $def['status'], true)) fail(422, 'Invalid status', ['status' => 'Invalid status']);
        $row = store_update($table, (int) $p['id'], $data);
        if (!$row) fail(404, 'Not found');
        respond(200, clean($row, $hidden));
    }
    if ($m === 'DELETE' && ($p = route(':r/:id', $segs))) {
        $id = (int) $p['id'];
        if ($table === 'users' && $id === $auth['id']) fail(409, 'You cannot delete your own account.');
        if (!store_remove($table, $id)) fail(404, 'Not found');
        respond(200, ['ok' => true]);
    }
    fail(404, 'Not found');
}
