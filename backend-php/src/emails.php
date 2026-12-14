<?php
declare(strict_types=1);

// Brand colours for HTML email. Email clients cannot read CSS variables, so the 8 tokens are repeated here once.
const C = ['navy' => '#01214D', 'blue' => '#244A87', 'sky' => '#6D8CC8', 'coral' => '#FF6B5B', 'tint' => '#E8EEF8', 'bg' => '#F7F9FC', 'muted' => '#5B6475', 'line' => '#DCE3EE'];
const FONT = "Sora, 'Segoe UI', Arial, sans-serif";

function esc($v): string
{
    return htmlspecialchars((string) ($v ?? ''), ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function email_button(string $href, string $label): string
{
    return '<a href="' . esc($href) . '" style="display:inline-block;background:' . C['coral'] . ';color:' . C['navy'] . ';font-family:' . FONT . ';font-weight:600;font-size:15px;line-height:20px;text-decoration:none;padding:14px 28px;border-radius:999px">' . esc($label) . '</a>';
}

/** 680px wide, table based, inline styles: the layout of the three Figma email frames. */
function email_shell(string $preheader, string $heading, string $body, string $footer = 'NovaBloom · Websites that work. Brands that bloom.'): string
{
    $c = C;
    $f = FONT;
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . esc($heading) . "</title></head>
<body style=\"margin:0;padding:0;background:{$c['bg']}\"><span style=\"display:none;max-height:0;overflow:hidden;opacity:0\">" . esc($preheader) . "</span>
<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:{$c['bg']}\"><tr><td align=\"center\" style=\"padding:32px 12px\">
<table role=\"presentation\" width=\"680\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;max-width:680px;background:#ffffff;border:1px solid {$c['line']};border-radius:20px;overflow:hidden\">
<tr><td style=\"background:{$c['navy']};padding:28px 40px\"><span style=\"font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:24px;color:{$c['bg']}\">Nova<span style=\"color:{$c['coral']};font-style:italic\">Bloom</span></span></td></tr>
<tr><td style=\"padding:40px;font-family:$f;color:{$c['navy']};font-size:16px;line-height:26px\">
<h1 style=\"margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:40px;color:{$c['navy']}\">" . esc($heading) . "</h1>$body</td></tr>
<tr><td style=\"background:{$c['tint']};padding:20px 40px;font-family:$f;font-size:13px;line-height:20px;color:{$c['muted']}\">$footer</td></tr>
</table></td></tr></table></body></html>";
}

function email_row(string $k, string $v): string
{
    return '<tr><td style="padding:8px 0;color:' . C['muted'] . ';font-size:13px;width:120px;vertical-align:top">' . esc($k) . '</td><td style="padding:8px 0;font-weight:600">' . (esc($v) ?: '—') . '</td></tr>';
}

function lead_alert_email(array $l): string
{
    $c = C;
    $rows = email_row('Name', $l['name']) . email_row('Email', $l['email']) . email_row('Phone', $l['phone'] ?? '') . email_row('Company', $l['company'] ?? '') . email_row('Service', $l['service'] ?? '') . email_row('Budget', $l['budget'] ?? '');
    return email_shell('New lead from ' . $l['name'], 'New lead', "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-top:1px solid {$c['line']};border-bottom:1px solid {$c['line']};margin:8px 0 24px\">$rows</table>
<p style=\"margin:0 0 8px;color:{$c['muted']};font-size:13px\">Message</p><p style=\"margin:0 0 28px;background:{$c['bg']};border:1px solid {$c['line']};border-radius:12px;padding:16px\">" . str_replace("\n", '<br>', esc($l['message'] ?? '')) . '</p>' . email_button(config()['siteUrl'] . '/admin/leads', 'Open in admin'),
        'You get this because lead alerts are on in Admin → Settings.');
}

function lead_reply_email(string $name): string
{
    return email_shell('We got your message', 'Thanks, we’ve got it', '<p style="margin:0 0 24px">Hi ' . esc($name) . ', thanks for contacting NovaBloom. A real person will reply within one business day.</p>' . email_button(config()['siteUrl'] . '/portfolio', 'See recent work'));
}

function audit_report_email(string $name, array $r, string $reportUrl): string
{
    $c = C;
    $tone = ['pass' => $c['blue'], 'warn' => $c['coral'], 'fail' => $c['navy']];
    $mark = ['pass' => 'Pass', 'warn' => 'Improve', 'fail' => 'Fix'];
    $wins = $r['quickWins'] ? implode('', array_map(fn ($q) => '<li style="margin:0 0 8px">' . esc($q) . '</li>', $r['quickWins'])) : '<li>Nothing urgent. Nicely done.</li>';
    $checks = implode('', array_map(fn ($k) => "<tr><td style=\"padding:10px 0;border-top:1px solid {$c['line']};width:84px\"><span style=\"font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:{$tone[$k['status']]}\">{$mark[$k['status']]}</span></td><td style=\"padding:10px 0;border-top:1px solid {$c['line']}\"><strong>" . esc($k['label']) . "</strong><br><span style=\"color:{$c['muted']};font-size:14px\">" . esc($k['detail']) . '</span></td></tr>', $r['checks']));
    return email_shell("Your audit score: {$r['score']}/100", 'Your SEO & AEO audit', '<p style="margin:0 0 20px">Hi ' . esc($name) . ', here is the free audit for <strong>' . esc($r['url']) . "</strong>.</p>
<p style=\"margin:0 0 24px;background:{$c['tint']};border-radius:16px;padding:24px;text-align:center\"><span style=\"font-size:56px;line-height:60px;font-weight:700\">{$r['score']}</span><span style=\"color:{$c['muted']}\"> / 100</span></p>
<h2 style=\"margin:0 0 12px;font-size:20px\">Top quick wins</h2><ol style=\"margin:0 0 28px;padding-left:20px\">$wins</ol>
<h2 style=\"margin:0 0 8px;font-size:20px\">All checks</h2><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin:0 0 28px\">$checks</table>" . email_button($reportUrl, 'View the full report') . "
<p style=\"margin:24px 0 0;color:{$c['muted']};font-size:14px\">Want a free 20-minute walkthrough? Just reply to this email.</p>");
}

function subscribe_confirm_email(string $confirmUrl): string
{
    return email_shell('Confirm your subscription', 'One tap to confirm', '<p style="margin:0 0 24px">Confirm your email to get NovaBloom’s monthly notes on web, SEO &amp; AEO and social. No spam, and you can leave any time.</p>' . email_button($confirmUrl, 'Confirm subscription') . '
<p style="margin:24px 0 0;color:' . C['muted'] . ';font-size:14px">If you didn’t ask for this, ignore this email and nothing happens.</p>');
}
