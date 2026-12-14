<?php
declare(strict_types=1);

/**
 * Sends one email over SMTP (SSL on port 465, STARTTLS on 587). With no SMTP_HOST it does nothing,
 * so the forms still work while email is not set up. Throws on failure.
 */
function send_mail(string $to, string $subject, string $text, ?string $html = null, ?string $replyTo = null): void
{
    $c = config()['smtp'];
    if ($c['host'] === '') return;
    $from = config()['mailFrom'];
    $ssl = $c['port'] === 465;
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true, 'peer_name' => $c['host']]]);
    $sock = @stream_socket_client(($ssl ? 'ssl://' : 'tcp://') . $c['host'] . ':' . $c['port'], $errno, $errstr, 8, STREAM_CLIENT_CONNECT, $ctx);
    if (!$sock) throw new RuntimeException("SMTP connect failed: $errstr");
    stream_set_timeout($sock, 10);

    $read = function () use ($sock): string {
        $out = '';
        while (($line = fgets($sock, 1024)) !== false) {
            $out .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') break;
        }
        return $out;
    };
    $cmd = function (string $line, array $ok) use ($sock, $read): string {
        if ($line !== '') fwrite($sock, $line . "\r\n");
        $reply = $read();
        if (!in_array((int) substr($reply, 0, 3), $ok, true)) throw new RuntimeException('SMTP error: ' . trim(explode("\n", $reply)[0]));
        return $reply;
    };

    try {
        $cmd('', [220]);
        $host = preg_replace('/[^a-z0-9.-]/i', '', parse_url(config()['siteUrl'], PHP_URL_HOST) ?: 'localhost');
        $ehlo = $cmd("EHLO $host", [250]);
        if (!$ssl && ($c['port'] === 587 || stripos($ehlo, 'STARTTLS') !== false)) {
            $cmd('STARTTLS', [220]);
            if (!stream_socket_enable_crypto($sock, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) throw new RuntimeException('STARTTLS failed');
            $cmd("EHLO $host", [250]);
        }
        if ($c['user'] !== '') {
            $cmd('AUTH LOGIN', [334]);
            $cmd(base64_encode($c['user']), [334]);
            $cmd(base64_encode($c['pass']), [235]);
        }
        $cmd('MAIL FROM:<' . clean_addr($from) . '>', [250]);
        $cmd('RCPT TO:<' . clean_addr($to) . '>', [250, 251]);
        $cmd('DATA', [354]);
        fwrite($sock, mime_message($from, $to, $subject, $text, $html, $replyTo) . "\r\n.\r\n");
        $cmd('', [250]);
        $cmd('QUIT', [221]);
    } catch (Throwable $e) {
        // Log the failure (address and error only, never the message or credentials) so a broken mailbox is noticed.
        error_log("Mail to $to failed: " . $e->getMessage());
        throw $e;
    } finally {
        fclose($sock);
    }
}

function clean_addr(string $a): string
{
    $a = trim($a);
    if (!filter_var($a, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('Invalid email address');
    return $a;
}

function mime_message(string $from, string $to, string $subject, string $text, ?string $html, ?string $replyTo): string
{
    $enc = fn (string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
    $domain = substr(strrchr($from, '@') ?: '@localhost', 1);
    $h = [
        'From: ' . $enc('NovaBloom') . ' <' . clean_addr($from) . '>',
        'To: <' . clean_addr($to) . '>',
        'Subject: ' . $enc($subject),
        'Date: ' . date(DATE_RFC2822),
        'Message-ID: <' . bin2hex(random_bytes(12)) . "@$domain>",
        'MIME-Version: 1.0',
    ];
    if ($replyTo) $h[] = 'Reply-To: <' . clean_addr($replyTo) . '>';
    $part = fn (string $type, string $s) => "Content-Type: $type; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . rtrim(chunk_split(base64_encode($s)));
    if ($html === null) {
        $msg = implode("\r\n", $h) . "\r\n" . $part('text/plain', $text);
    } else {
        $b = 'nb-' . bin2hex(random_bytes(8));
        $h[] = "Content-Type: multipart/alternative; boundary=\"$b\"";
        $msg = implode("\r\n", $h) . "\r\n\r\n--$b\r\n" . $part('text/plain', $text) . "\r\n--$b\r\n" . $part('text/html', $html) . "\r\n--$b--";
    }
    // Lines starting with a dot would end the SMTP message early.
    return preg_replace('/^\./m', '..', $msg);
}

/** Queues an email to be sent after the visitor has their response. A failed email never breaks the request. */
function notify(string $to, string $subject, string $text, ?string $html = null, ?string $replyTo = null): void
{
    after_response('mail', [$to, $subject, $text, $html, $replyTo]);
}
