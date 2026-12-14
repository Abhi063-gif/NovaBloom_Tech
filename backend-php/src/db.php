<?php
declare(strict_types=1);

/** Columns each table accepts. Anything else in a request body is ignored, so no one can write hidden fields. */
const TABLES = [
    'users' => ['full_name', 'email', 'password_hash', 'role', 'status', 'reset_token', 'reset_expires'],
    'leads' => ['name', 'email', 'phone', 'company', 'service', 'budget', 'message', 'source', 'status'],
    'audit_requests' => ['website_url', 'email', 'name', 'status', 'score', 'report', 'report_token', 'finished_at'],
    'services' => ['name', 'slug', 'tagline', 'starting_price', 'includes', 'description', 'billing', 'icon', 'image', 'meta_title', 'meta_description', 'best_for', 'timeline', 'cta_title', 'cta_text', 'visible', 'display_order'],
    'packages' => ['group_name', 'name', 'slug', 'price', 'period', 'points', 'cta', 'featured', 'visible', 'display_order'],
    'portfolio' => ['title', 'slug', 'client', 'industry', 'services_delivered', 'challenge', 'strategy', 'headline_result', 'cover_image', 'summary', 'metrics', 'quote', 'quote_author', 'published'],
    'faqs' => ['group_name', 'question', 'answer', 'quick', 'visible', 'display_order'],
    'stats' => ['group_name', 'value', 'label', 'visible', 'display_order'],
    'team_members' => ['name', 'role', 'photo', 'visible', 'display_order'],
    'jobs' => ['title', 'details', 'visible', 'display_order'],
    'list_items' => ['group_name', 'title', 'text', 'visible', 'display_order'],
    'testimonials' => ['client_name', 'company', 'rating', 'visible', 'review', 'avatar'],
    'blog_posts' => ['title', 'slug', 'category', 'status', 'author', 'meta_title', 'excerpt', 'content', 'faq', 'cover_image'],
    'newsletter_subscribers' => ['email', 'confirmed', 'token', 'unsub_token', 'status'],
    'admin_log' => ['user_id', 'action', 'resource', 'status_code', 'ip'],
];

/** Columns added after the first release, so an existing database upgrades in place. */
const ADDED_COLUMNS = [
    ['leads', 'source', 'VARCHAR(190)'], ['audit_requests', 'score', 'INT NULL'], ['audit_requests', 'report', 'MEDIUMTEXT NULL'],
    ['audit_requests', 'finished_at', 'TIMESTAMP NULL'], ['users', 'reset_token', 'VARCHAR(100) NULL'], ['users', 'reset_expires', 'BIGINT NULL'],
    ['newsletter_subscribers', 'unsub_token', 'VARCHAR(64)'], ['audit_requests', 'report_token', 'VARCHAR(64) NULL'],
    ['blog_posts', 'cover_image', 'VARCHAR(255)'], ['team_members', 'photo', 'VARCHAR(255)'], ['testimonials', 'avatar', 'VARCHAR(255)'],
    ['services', 'image', 'VARCHAR(255)'], ['services', 'meta_title', 'VARCHAR(160)'], ['services', 'meta_description', 'VARCHAR(320)'], ['services', 'best_for', 'VARCHAR(160)'],
    ['services', 'timeline', 'VARCHAR(80)'], ['services', 'cta_title', 'VARCHAR(160)'], ['services', 'cta_text', 'VARCHAR(255)'],
    ['portfolio', 'summary', 'VARCHAR(320)'], ['portfolio', 'metrics', 'TEXT'], ['portfolio', 'quote', 'TEXT'], ['portfolio', 'quote_author', 'VARCHAR(160)'],
];
const TIME_COLUMNS = ['created_at', 'finished_at'];

function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = config()['db'];
    $opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_STRINGIFY_FETCHES => false];
    if ($c['ssl']) $opts[PDO::MYSQL_ATTR_SSL_CA] = ini_get('openssl.cafile') ?: true;
    $pdo = new PDO("mysql:host={$c['host']};port={$c['port']};dbname={$c['name']};charset=utf8mb4", $c['user'], $c['password'], $opts);
    // All times are stored and returned in UTC, and sent to the website as ISO strings.
    $pdo->exec("SET time_zone = '+00:00'");
    nb_migrate($pdo);
    return $pdo;
}

/** Creates missing tables and columns. Runs once per schema version, not on every request. */
function nb_migrate(PDO $pdo): void
{
    $file = __DIR__ . '/schema.sql';
    $marker = NB_ROOT . '/storage/schema-' . substr(hash('sha256', config()['db']['name'] . filemtime($file) . filesize($file)), 0, 12);
    if (is_file($marker)) return;
    $schema = (string) file_get_contents($file);
    foreach (array_filter(array_map('trim', explode(';', $schema))) as $sql) $pdo->exec($sql);
    $check = $pdo->prepare('SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?');
    foreach (ADDED_COLUMNS as [$table, $column, $ddl]) {
        $check->execute([$table, $column]);
        if (!$check->fetchColumn()) $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$column` $ddl");
    }
    @touch($marker);
}

function nb_table(string $t): string
{
    if (!isset(TABLES[$t])) throw new InvalidArgumentException('bad table');
    return "`$t`";
}

/** Keeps only the table's own columns and turns values into what MySQL expects. */
function pick(string $t, array $data): array
{
    $out = [];
    foreach ($data as $k => $v) {
        if (!in_array($k, TABLES[$t], true)) continue;
        $out[$k] = is_bool($v) ? (int) $v : (is_array($v) || is_object($v) ? json_encode($v) : $v);
    }
    return $out;
}

/** Shapes a database row like the Node API did: numbers stay numbers, times become ISO strings (UTC). */
function shape(array $row): array
{
    foreach (TIME_COLUMNS as $k) {
        if (isset($row[$k]) && is_string($row[$k]) && $row[$k] !== '') $row[$k] = str_replace(' ', 'T', $row[$k]) . '.000Z';
    }
    return $row;
}

function store_list(string $t): array
{
    return array_map('shape', db()->query('SELECT * FROM ' . nb_table($t) . ' ORDER BY id DESC')->fetchAll());
}

function store_get(string $t, int $id): ?array
{
    $s = db()->prepare('SELECT * FROM ' . nb_table($t) . ' WHERE id = ?');
    $s->execute([$id]);
    $r = $s->fetch();
    return $r ? shape($r) : null;
}

function store_find(string $t, string $col, $value): ?array
{
    if ($col !== 'id' && !in_array($col, TABLES[$t] ?? [], true)) throw new InvalidArgumentException('bad column');
    $s = db()->prepare('SELECT * FROM ' . nb_table($t) . " WHERE `$col` = ? LIMIT 1");
    $s->execute([$value]);
    $r = $s->fetch();
    return $r ? shape($r) : null;
}

function store_create(string $t, array $data): array
{
    $d = pick($t, $data);
    $cols = implode(',', array_map(fn ($k) => "`$k`", array_keys($d)));
    $marks = implode(',', array_fill(0, count($d), '?'));
    db()->prepare('INSERT INTO ' . nb_table($t) . ($d ? " ($cols) VALUES ($marks)" : ' () VALUES ()'))->execute(array_values($d));
    return store_get($t, (int) db()->lastInsertId()) ?? [];
}

function store_update(string $t, int $id, array $data): ?array
{
    $d = pick($t, $data);
    if ($d) {
        $set = implode(',', array_map(fn ($k) => "`$k` = ?", array_keys($d)));
        db()->prepare('UPDATE ' . nb_table($t) . " SET $set WHERE id = ?")->execute([...array_values($d), $id]);
    }
    return store_get($t, $id);
}

function store_remove(string $t, int $id): bool
{
    $s = db()->prepare('DELETE FROM ' . nb_table($t) . ' WHERE id = ?');
    $s->execute([$id]);
    return $s->rowCount() > 0;
}

function settings_get(): array
{
    $out = [];
    foreach (db()->query('SELECT `key`, value FROM settings')->fetchAll() as $r) $out[$r['key']] = (string) $r['value'];
    return $out;
}

function settings_set(array $values): void
{
    $s = db()->prepare('INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)');
    foreach ($values as $k => $v) $s->execute([$k, $v]);
}

function track_view(string $path): void
{
    db()->prepare('INSERT INTO page_views (day, path, views) VALUES (UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE views = views + 1')->execute([$path]);
}

function view_stats(int $days): array
{
    $s = db()->prepare("SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, path, views FROM page_views WHERE day >= DATE_SUB(UTC_DATE(), INTERVAL ? DAY)");
    $s->execute([$days]);
    return $s->fetchAll();
}
