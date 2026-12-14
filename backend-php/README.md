# NovaBloom API (PHP)

The PHP version of the NovaBloom backend, for shared hosting such as Hostinger. It replaces the Node API in `backend/`:
- Same URLs and the same JSON.
- Same MySQL tables.
- Same security rules.

The website (`frontend/`) needs no change. You only point its `API_URL` at this API.

Requirements: PHP 8.1+ with the `pdo_mysql`, `curl`, `openssl` and `mbstring` extensions (all on by default at Hostinger), and MySQL 5.7+ / MariaDB 10.4+.

## Layout

| Path | What it is |
|---|---|
| `index.php` | The only entry point. `.htaccess` sends every request here, so no other file can be opened from a browser. |
| `src/` | Code, `schema.sql`, starter content (`seed.json`). Blocked from the web. |
| `storage/` | Uploaded images and schema markers. Blocked from the web. Must be writable. |
| `bin/install.php` | One-time setup: tables, starter content, first admin. |
| `bin/mail-test.php` | Sends one test email with your SMTP settings. |
| `.env` | Your settings (copy from `.env.example`). Never commit it. |

## Deploy on Hostinger

The website is a Next.js app, so it needs Node.js. Hostinger runs Node.js "Web Apps" on the **Business** and **Cloud** plans.

1. **Create the database.** In hPanel → Databases → MySQL Databases, create a database and a user.
2. **Create the API subdomain.** In hPanel → Domains → Subdomains, create `api.novabloomtech.in`.
3. **Upload the API files.**
   - Upload this folder's contents to the subdomain's folder, for example `public_html/api/` or `domains/api.novabloomtech.in/public_html/`.
   - Upload `.htaccess`, `src/`, `bin/`, `storage/` and `index.php`.
4. **Add your settings.** Copy `.env.example` to `.env` and fill it in: `JWT_SECRET`, the database details, SMTP, and `SEED_ADMIN_PASSWORD`.
5. **Set up the database contents.** Pick one:
   - **Fresh start:** over SSH, run `php bin/install.php`. Then delete `SEED_ADMIN_PASSWORD` from `.env`.
   - **Keep your current data:** in phpMyAdmin, export your local `novabloom` database and import it into the Hostinger database. The tables are identical, so the import includes your admin user.
6. **Check the API.** Open `https://api.novabloomtech.in/api/health`. It should show `{"ok":true}`.
7. **Point the website at the API.** In the website's Web App settings, set the environment variable `API_URL=https://api.novabloomtech.in`.
8. **Test email.** Run `php bin/mail-test.php`.

## Local development

```
php -S 127.0.0.1:4000 index.php
```

Put `APP_ENV=development` in `.env`. Without it, the login cookie is marked HTTPS-only and won't work on `http://localhost`.

## Background work (emails and audits)

Emails and SEO audits run after the visitor already has their answer:
- **On Hostinger (LiteSpeed):** inside the same request, after the response is released.
- **On `php -S`:** PHP's built-in server has only one worker, so the API hands the work to a separate `bin/job.php` process. Otherwise one slow email would freeze every other request.

An audit may take at most 25 seconds in total, and email connections give up after 8–10 seconds.
