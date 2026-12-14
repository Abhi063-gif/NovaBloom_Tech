<?php
declare(strict_types=1);

/** Image types accepted from the admin. SVG is refused on purpose: it can carry scripts. */
const UPLOAD_TYPES = ['png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'gif' => 'image/gif', 'avif' => 'image/avif'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const UPLOAD_NAME = '/^[a-f0-9]{24}\.(png|jpg|webp|gif|avif)$/';

/** The image type from the file's real signature, not from what the browser claims. */
function image_ext(string $b): ?string
{
    if (strncmp($b, "\x89PNG\r\n\x1a\n", 8) === 0) return 'png';
    if (strncmp($b, "\xff\xd8\xff", 3) === 0) return 'jpg';
    if (substr($b, 0, 4) === 'RIFF' && substr($b, 8, 4) === 'WEBP') return 'webp';
    if (substr($b, 0, 4) === 'GIF8') return 'gif';
    if (substr($b, 4, 4) === 'ftyp' && preg_match('/avif|avis/', substr($b, 8, 8))) return 'avif';
    return null;
}

function mime_for(string $name): string
{
    return UPLOAD_TYPES[pathinfo($name, PATHINFO_EXTENSION)] ?? 'application/octet-stream';
}

function upload_dir(): string
{
    return rtrim(config()['uploadDir'], '/\\');
}

function uploads_in_db(): bool
{
    return config()['uploadStorage'] === 'db';
}

function upload_put(string $name, string $data): void
{
    if (uploads_in_db()) { db()->prepare('INSERT INTO uploads (name, data) VALUES (?, ?)')->execute([$name, $data]); return; }
    if (!is_dir(upload_dir())) mkdir(upload_dir(), 0750, true);
    file_put_contents(upload_dir() . '/' . $name, $data, LOCK_EX);
}

function upload_get(string $name): ?string
{
    if (!preg_match(UPLOAD_NAME, $name)) return null;
    if (uploads_in_db()) { $s = db()->prepare('SELECT data FROM uploads WHERE name = ?'); $s->execute([$name]); $d = $s->fetchColumn(); return $d === false ? null : (string) $d; }
    $f = upload_dir() . '/' . $name;
    return is_file($f) ? (string) file_get_contents($f) : null;
}

function upload_list(): array
{
    if (uploads_in_db()) {
        return array_map(fn ($r) => ['name' => $r['name'], 'size' => (int) $r['size'], 'uploaded_at' => str_replace(' ', 'T', $r['created_at']) . '.000Z'], db()->query('SELECT name, LENGTH(data) AS size, created_at FROM uploads')->fetchAll());
    }
    if (!is_dir(upload_dir())) return [];
    $out = [];
    foreach (scandir(upload_dir()) ?: [] as $n) {
        if (!preg_match(UPLOAD_NAME, $n)) continue;
        $f = upload_dir() . "/$n";
        $out[] = ['name' => $n, 'size' => filesize($f), 'uploaded_at' => gmdate('Y-m-d\TH:i:s.000\Z', (int) filemtime($f))];
    }
    return $out;
}

function upload_remove(string $name): bool
{
    if (!preg_match(UPLOAD_NAME, $name)) return false;
    if (uploads_in_db()) { $s = db()->prepare('DELETE FROM uploads WHERE name = ?'); $s->execute([$name]); return $s->rowCount() > 0; }
    $f = upload_dir() . "/$name";
    return is_file($f) && unlink($f);
}

/** Saves a checked image under a random name. Returns null when it is not a supported image or too big. */
function save_image(string $data): ?array
{
    $ext = image_ext($data);
    if ($ext === null || $data === '' || strlen($data) > MAX_UPLOAD_BYTES) return null;
    $name = bin2hex(random_bytes(12)) . ".$ext";
    upload_put($name, $data);
    return ['url' => "/api/uploads/$name"];
}
