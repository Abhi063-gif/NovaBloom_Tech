# NovaBloom — Final QA & Security Audit

Date: 2026-12-13 · Scope: `frontend/` (Next.js 16), `backend/` (Express 5 + MySQL) · No UI design changes were made.

## 1. Verdict

**Ready for launch from a code point of view.** Every automated check passes and no exploitable issue was found. What remains is account setup that only the owner can do: a mailbox for `admin@novabloomtech.in`, SMTP credentials, and hosting.

## 2. Results

| Check | Result |
|---|---|
| Frontend type-check, lint | Pass (0 errors, 0 warnings) |
| Frontend unit tests | 12 / 12 pass |
| Backend type-check, build | Pass |
| Backend API + security tests | 66 / 66 pass (2 new tests for the audit trail) |
| Browser tests (Playwright, desktop 1440 + mobile 390, all specs) | 200 pass, 2 skipped (mobile-only / desktop-only cases) |
| Production build, run twice in a row | Pass both times |
| Screen crawl (every sitemap URL + thank-you, admin and account pages) | 61 / 61 load; unknown URL returns 404 |
| API security probe (direct and through the website) | 266 / 266 checks pass |
| Dependency audit (production) | 0 vulnerabilities, frontend and backend |
| Email sending (local test mail server) | Admin alert, visitor auto-reply and subscription confirmation all delivered |

## 3. Security probe — what was attacked

- 81 admin and account endpoints called without a session, directly and through the website: all return 401.
- Forged sessions (garbage, unsigned `alg: none`, wrong signature): all 401.
- State-changing requests without the anti-CSRF header: all 403.
- Editor account: blocked (403) from users, subscribers, audit trail, CSV exports of users/subscribers, running audits, changing settings, and creating, editing or deleting leads. Editors can *view* leads and settings by design (settings hold no secrets).
- Admin user list never returns password hashes or reset tokens. New users get an emailed temporary password; no one can set another user's password.
- Public endpoints (`/api/public/*`) contain no passwords, tokens, lead data or SMTP details. Audit reports open only with their private token.
- `/.env`, `/backend/.env`, `/.git/config`, `/package.json`, build folders and path-traversal attempts on uploads: all 404.
- Security headers present: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy; no `X-Powered-By`.
- `robots.txt` blocks `/admin`.

## 4. Earlier audit findings — what was true and what was done

| # | Finding | Verdict | Action |
|---|---|---|---|
| 1 | Build not repeatable (`ENOTEMPTY` in `.next`) | Not a code bug. It happens when building into `.next` while `next dev` is using it. Two clean builds in a row pass. | None. In CI, build in a fresh checkout (the default). |
| 2 | Missing CORS middleware | Not a vulnerability. The website calls the API through its own `/api` proxy, so the browser never makes cross-origin calls. With no CORS headers, browsers block other sites from calling the API, which is the secure default. Adding CORS with credentials would *widen* access. | None. `ALLOWED_ORIGIN` is currently unused. |
| 3 | Rate limits spoofable via `X-Forwarded-For` | Partly true: it depends on how many proxies sit in front of the API. With exactly one (the website), a client cannot spoof it. Behind a second proxy, the limits would key on the wrong IP. | Added `TRUST_PROXY` setting (default 1). Set it to 2 when the API runs behind a host's load balancer (for example Render). |
| 4 | Only Chromium in Playwright | True, but CLAUDE.md does not require Firefox/WebKit. Adding them needs ~300 MB of browser downloads. | Not done; can be added on request. |
| 5 | No audit trail for admin actions | True. | Added `admin_log` table. It records logins, failed logins and every admin change: who, what, result, IP and time. It never stores request bodies or passwords. Admins can read it at `GET /api/admin/log` (no screen added, per the no-UI-change rule). |
| — | "Maintenance mode not enforced" | Wrong: the site layout shows the "back soon" page and sets `noindex` when it is on. | None. |

## 5. Changes made in this pass

Backend:
- `admin_log` table, logging middleware, `GET /api/admin/log` (admin only), 2 tests.
- `TRUST_PROXY` setting for rate-limit IPs.
- Mailer: SSL on port 465, STARTTLS required on 587, sender shown as "NovaBloom", failures logged (address and error only), lead alerts set **Reply-To** to the visitor so the admin can reply directly. New `npm run mail:test` sends a test email.
- Contact defaults: `admin@novabloomtech.in`, `+91 628 453 3286; +91 708 718 5027`. Running the seed replaces the old placeholders in an existing database, but never values an admin typed.
- `.env.example` documents `TRUST_PROXY`, `DB_SSL`, `UPLOAD_STORAGE`.
- Your `backend/.env`: only `MAIL_FROM` and `ADMIN_ALERT_EMAIL` changed, to `admin@novabloomtech.in`.

Frontend (content only, no design change):
- Email `admin@novabloomtech.in` and both phone numbers in the footer, contact page, legal pages and Organization structured data. The footer now lists the two numbers as two tap-to-call lines in the existing style.

## 6. Email: what you still need to do

Sending and receiving need a real mailbox for `admin@novabloomtech.in`. Recommended (free): **Zoho Mail Forever Free** (receive + SMTP send), or Cloudflare Email Routing to forward to Gmail plus an SMTP sender such as Brevo.

1. Create the mailbox and add the MX, SPF, DKIM and DMARC records your provider shows you to the `novabloomtech.in` DNS.
2. Create an app password for SMTP.
3. In `backend/.env` set `SMTP_HOST` (Zoho India: `smtp.zoho.in`), `SMTP_PORT=465`, `SMTP_USER=admin@novabloomtech.in`, `SMTP_PASS=<app password>`.
4. Run `npm run mail:test` in `backend/`. A test email should arrive in the mailbox.
5. Run `npm run seed` in `backend/` (or edit Admin → Settings) so your database shows the new email and numbers.

## 7. Known limits (not defects)

- Sessions are 8-hour JWTs and cannot be revoked before they expire. Disabling a user does block them at once, because the role and status are checked against the database on every request.
- Uploaded images stay in a folder unless `UPLOAD_STORAGE=db`. Back up that folder.
- Performance figures depend on the final host. Check Google PageSpeed Insights once the site is live.
