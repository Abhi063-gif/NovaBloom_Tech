<?php
declare(strict_types=1);

const BLOCKED_V4 = [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4]];
const BLOCKED_V6 = [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]];

function in_subnet(string $ipBin, string $netBin, int $bits): bool
{
    $bytes = intdiv($bits, 8);
    if (substr($ipBin, 0, $bytes) !== substr($netBin, 0, $bytes)) return false;
    $rest = $bits % 8;
    if ($rest === 0) return true;
    $mask = (0xff << (8 - $rest)) & 0xff;
    return (ord($ipBin[$bytes]) & $mask) === (ord($netBin[$bytes]) & $mask);
}

/** True only for public internet addresses, so the audit tool can never reach the server's own network (SSRF). */
function is_public_address(string $addr): bool
{
    if (preg_match('/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i', $addr, $m)) $addr = $m[1];
    $bin = @inet_pton($addr);
    if ($bin === false) return false;
    foreach (strlen($bin) === 4 ? BLOCKED_V4 : BLOCKED_V6 as [$net, $bits]) {
        if (in_subnet($bin, (string) inet_pton($net), $bits)) return false;
    }
    return true;
}

function resolve_url(string $base, string $loc): string
{
    if (preg_match('~^[a-z][a-z0-9+.-]*:~i', $loc)) return $loc;
    $b = parse_url($base);
    $origin = $b['scheme'] . '://' . $b['host'] . (isset($b['port']) ? ':' . $b['port'] : '');
    if (str_starts_with($loc, '//')) return $b['scheme'] . ':' . $loc;
    if (str_starts_with($loc, '/')) return $origin . $loc;
    $dir = preg_replace('~/[^/]*$~', '/', $b['path'] ?? '/');
    return $origin . $dir . $loc;
}

/** Fetches a public web page for the audit: http(s) only, ports 80/443, public IPs only (checked on every redirect), 8 s, 1.5 MB. */
function safe_fetch(string $input): array
{
    $url = $input;
    $start = microtime(true);
    for ($hop = 0; $hop < 5; $hop++) {
        $u = parse_url($url);
        if (!$u || !isset($u['scheme'], $u['host']) || !in_array(strtolower($u['scheme']), ['http', 'https'], true)) throw new RuntimeException('Only http and https URLs are allowed');
        $scheme = strtolower($u['scheme']);
        $port = $u['port'] ?? ($scheme === 'https' ? 443 : 80);
        if (!in_array($port, [80, 443], true)) throw new RuntimeException('Port not allowed');
        $host = strtolower(trim($u['host'], '[]'));
        if (filter_var($host, FILTER_VALIDATE_IP)) {
            $addrs = [$host];
        } else {
            $addrs = gethostbynamel($host) ?: [];
            foreach (@dns_get_record($host, DNS_AAAA) ?: [] as $r) if (!empty($r['ipv6'])) $addrs[] = $r['ipv6'];
        }
        $public = array_values(array_filter($addrs, 'is_public_address'));
        if (!$public) throw new RuntimeException('Address not allowed');
        $ip = $public[0];
        if (!isset($u['path'])) $url .= '/';

        $left = ($GLOBALS['nb_deadline'] ?? PHP_INT_MAX) - microtime(true);
        if ($left < 1) throw new RuntimeException('Timed out');
        $cap = (int) min(8, ceil($left));
        $headers = [];
        $body = '';
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RESOLVE => ["$host:$port:" . (str_contains($ip, ':') ? "[$ip]" : $ip)],
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
            CURLOPT_PROXY => '',
            CURLOPT_TIMEOUT => $cap,
            CURLOPT_CONNECTTIMEOUT => $cap,
            CURLOPT_ENCODING => '',
            CURLOPT_HTTPHEADER => ['User-Agent: NovaBloomAuditBot/1.0 (+site audit)', 'Accept: text/html,*/*;q=0.5'],
            CURLOPT_HEADERFUNCTION => function ($ch, $line) use (&$headers) {
                $p = explode(':', $line, 2);
                if (count($p) === 2) { $k = strtolower(trim($p[0])); $headers[$k] = isset($headers[$k]) ? $headers[$k] . ',' . trim($p[1]) : trim($p[1]); }
                return strlen($line);
            },
            CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$body) {
                if (strlen($body) + strlen($chunk) > 1_500_000) return -1;
                $body .= $chunk;
                return strlen($chunk);
            },
        ]);
        $ok = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $err = curl_errno($ch);
        if ($ok === false) throw new RuntimeException($err === CURLE_WRITE_ERROR ? 'Page too large' : ($err === CURLE_OPERATION_TIMEDOUT ? 'Timed out' : 'Could not reach the website'));
        if (in_array($status, [301, 302, 303, 307, 308], true) && !empty($headers['location'])) { $url = resolve_url($url, $headers['location']); continue; }
        return ['status' => $status, 'body' => $body, 'headers' => $headers, 'ms' => (int) round((microtime(true) - $start) * 1000), 'finalUrl' => $url];
    }
    throw new RuntimeException('Too many redirects');
}

function html_attr(string $tag, string $name): ?string
{
    return preg_match('/' . $name . '\s*=\s*["\']([^"\']*)["\']/i', $tag, $m) ? $m[1] : null;
}

function meta_content(string $html, string $key, string $by = 'name'): ?string
{
    preg_match_all('/<meta\b[^>]*>/i', $html, $all);
    foreach ($all[0] as $tag) if (strtolower((string) html_attr($tag, $by)) === $key) { $c = html_attr($tag, 'content'); return $c === null ? null : trim($c); }
    return null;
}

function plain_text(string $s): string
{
    return trim(preg_replace('/\s+/u', ' ', str_replace('&amp;', '&', preg_replace('/<[^>]*>/', ' ', $s))));
}

/** Scores a page on 19 SEO and AEO checks. $fetch defaults to the safe fetcher. */
function run_audit(string $input, ?callable $fetch = null): array
{
    $fetch ??= 'safe_fetch';
    $page = $fetch($input);
    $html = $page['body'];
    $p = parse_url($page['finalUrl']);
    $origin = $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
    $probe = function (string $path) use ($fetch, $origin) { try { $r = $fetch($origin . $path); return $r['status'] === 200 && strlen($r['body']) > 0; } catch (Throwable) { return false; } };
    $hasRobots = $probe('/robots.txt');
    $hasSitemap = $probe('/sitemap.xml');

    $title = preg_match('/<title[^>]*>([\s\S]*?)<\/title>/i', $html, $m) ? plain_text($m[1]) : '';
    $desc = meta_content($html, 'description') ?? '';
    $h1 = preg_match_all('/<h1\b[^>]*>([\s\S]*?)<\/h1>/i', $html);
    $h2 = preg_match_all('/<h2\b[^>]*>/i', $html);
    preg_match_all('/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/i', $html, $hs);
    $questions = count(array_filter($hs[1], fn ($t) => str_ends_with(plain_text($t), '?')));
    preg_match_all('/<img\b[^>]*>/i', $html, $im);
    $imgs = $im[0];
    $withAlt = count(array_filter($imgs, fn ($t) => trim((string) html_attr($t, 'alt')) !== '' || preg_match('/alt\s*=\s*["\']\s*["\']/i', $t)));
    preg_match_all('/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i', $html, $ldm);
    $ld = $ldm[1];
    $ldTypes = implode(' ', $ld);
    $robotsMeta = strtolower(meta_content($html, 'robots') ?? '');
    $bytes = strlen($html);
    $https = str_starts_with($page['finalUrl'], 'https:');
    $R = fn (bool $c, bool $w = false) => $c ? 'pass' : ($w ? 'warn' : 'fail');
    $canonical = (bool) preg_match('/<link[^>]+rel=["\']canonical["\']/i', $html);
    $viewport = meta_content($html, 'viewport');
    $lang = (bool) preg_match('/<html[^>]+lang=/i', $html);
    $og = count(array_filter(['og:title', 'og:description', 'og:image'], fn ($k) => (bool) meta_content($html, $k, 'property')));
    $answerTypes = (bool) preg_match('/FAQPage|Organization|HowTo|Article/', $ldTypes);
    $noindex = str_contains($robotsMeta, 'noindex') || str_contains($page['headers']['x-robots-tag'] ?? '', 'noindex');
    $tl = mb_strlen($title);
    $dl = mb_strlen($desc);
    $ratio = $imgs ? $withAlt / count($imgs) : 1;

    $checks = [
        ['https', 'Secure connection (HTTPS)', 8, 'Serve the whole site over HTTPS and redirect http to https.', $R($https), $https ? 'Page is served over HTTPS.' : 'Page is not served over HTTPS.'],
        ['status', 'Page loads successfully', 4, 'Make sure the page returns HTTP 200.', $R($page['status'] === 200), "HTTP status {$page['status']}."],
        ['title', 'Page title', 9, 'Write a unique title of 10–60 characters that contains your main keyword.', $title === '' ? 'fail' : ($tl >= 10 && $tl <= 60 ? 'pass' : 'warn'), $title !== '' ? "$tl characters: “" . mb_substr($title, 0, 80) . '”.' : 'No <title> found.'],
        ['description', 'Meta description', 9, 'Add a meta description of 70–160 characters that sells the click.', $desc === '' ? 'fail' : ($dl >= 70 && $dl <= 160 ? 'pass' : 'warn'), $desc !== '' ? "$dl characters." : 'No meta description found.'],
        ['h1', 'One main heading (H1)', 7, 'Use exactly one H1 that states what the page is about.', $R($h1 === 1, $h1 > 1), "$h1 H1 heading(s) found."],
        ['h2', 'Sub-headings (H2)', 3, 'Break content into sections with H2 headings.', $R($h2 > 0), "$h2 H2 heading(s) found."],
        ['alt', 'Image alt text', 6, 'Add descriptive alt text to every meaningful image.', !$imgs ? 'pass' : ($ratio >= 0.9 ? 'pass' : ($ratio >= 0.5 ? 'warn' : 'fail')), $imgs ? "$withAlt of " . count($imgs) . ' images have alt text.' : 'No images found.'],
        ['canonical', 'Canonical URL', 5, 'Add <link rel="canonical"> pointing at the preferred URL.', $R($canonical), $canonical ? 'Canonical tag present.' : 'No canonical tag.'],
        ['viewport', 'Mobile viewport', 5, 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.', $R((bool) $viewport), $viewport ? 'Viewport tag present.' : 'No viewport tag.'],
        ['lang', 'Page language', 3, 'Set the lang attribute on <html>.', $R($lang), $lang ? 'lang attribute present.' : 'No lang attribute.'],
        ['og', 'Social sharing tags (Open Graph)', 5, 'Add og:title, og:description and og:image tags.', $og === 3 ? 'pass' : ($og > 0 ? 'warn' : 'fail'), "$og of 3 core Open Graph tags found."],
        ['jsonld', 'Structured data (JSON-LD)', 7, 'Add JSON-LD schema (Organization, Service, FAQPage, Article).', $R(count($ld) > 0), $ld ? count($ld) . ' JSON-LD block(s) found.' : 'No JSON-LD found.'],
        ['aeo-schema', 'AI-answer schema (FAQ / Organization)', 5, 'Add FAQPage or Organization schema so AI answers can quote you.', $R($answerTypes), $answerTypes ? 'Answer-friendly schema types found.' : 'No FAQ, HowTo, Article or Organization schema.'],
        ['aeo-questions', 'Question-style headings (AEO)', 4, 'Add headings phrased as questions, each followed by a short direct answer.', $R($questions > 0), "$questions question-style heading(s)."],
        ['indexable', 'Allowed to be indexed', 6, 'Remove the noindex directive if this page should rank.', $R(!$noindex), str_contains($robotsMeta, 'noindex') ? 'Page is set to noindex.' : 'No noindex directive.'],
        ['robots', 'robots.txt', 3, 'Publish a robots.txt that links to your sitemap.', $R($hasRobots), $hasRobots ? 'robots.txt found.' : 'robots.txt not found.'],
        ['sitemap', 'XML sitemap', 3, 'Publish /sitemap.xml and submit it in Google Search Console.', $R($hasSitemap), $hasSitemap ? 'sitemap.xml found.' : 'sitemap.xml not found.'],
        ['speed', 'Server response time', 5, 'Use caching, a CDN and faster hosting to cut response time below 1.5s.', $page['ms'] < 1500 ? 'pass' : ($page['ms'] < 3000 ? 'warn' : 'fail'), "{$page['ms']} ms to fetch the page."],
        ['weight', 'HTML size', 3, 'Reduce page HTML size (under 500 KB).', $bytes < 500_000 ? 'pass' : ($bytes < 1_000_000 ? 'warn' : 'fail'), round($bytes / 1024) . ' KB of HTML.'],
    ];
    $checks = array_map(fn ($c) => ['id' => $c[0], 'label' => $c[1], 'weight' => $c[2], 'fix' => $c[3], 'status' => $c[4], 'detail' => $c[5]], $checks);
    $total = array_sum(array_column($checks, 'weight'));
    $earned = array_sum(array_map(fn ($c) => $c['weight'] * ($c['status'] === 'pass' ? 1 : ($c['status'] === 'warn' ? 0.5 : 0)), $checks));
    $todo = array_values(array_filter($checks, fn ($c) => $c['status'] !== 'pass'));
    usort($todo, fn ($a, $b) => $b['weight'] <=> $a['weight']);
    $quickWins = array_map(fn ($c) => "{$c['label']}: {$c['fix']}", array_slice($todo, 0, 5));
    return ['url' => $page['finalUrl'], 'score' => (int) round($earned / $total * 100), 'checks' => $checks, 'quickWins' => $quickWins, 'ms' => $page['ms'], 'bytes' => $bytes];
}

function report_email_text(string $name, array $r): string
{
    $mark = ['pass' => '✔', 'warn' => '!', 'fail' => '✘'];
    $wins = $r['quickWins'] ? array_map(fn ($q, $i) => ($i + 1) . ". $q", $r['quickWins'], array_keys($r['quickWins'])) : ['Nothing urgent. Nicely done.'];
    return implode("\n", ["Hi $name,", '', "Here is your free SEO & AEO audit for {$r['url']}.", '', "Overall score: {$r['score']} / 100", '', 'Top quick wins:', ...$wins, '',
        'All checks:', ...array_map(fn ($c) => "[{$mark[$c['status']]}] {$c['label']}: {$c['detail']}", $r['checks']), '',
        'Want a free 20-minute walkthrough of this report? Reply to this email or book a call on our website.', '', 'NovaBloom']);
}
