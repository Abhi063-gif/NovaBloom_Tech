# NovaBloom

Website of [NovaBloom](https://novabloomtech.in/), a web development, SEO and social media agency in Jalandhar, India.

Marketing website + admin panel. `frontend/` (Next.js), `backend/` (Express + MySQL), `assets/` (Figma exports). Rules for contributors and Claude are in [CLAUDE.md](CLAUDE.md).

## Run locally (no database needed)

```powershell
# terminal 1 – API with an in-memory store (data resets on restart)
cd backend
$env:JWT_SECRET = "a-long-random-string-of-32-chars-or-more"
$env:SEED_ADMIN_PASSWORD = "choose-a-12-char-password"
npm run dev:memory

# terminal 2 – website (proxies /api to http://localhost:4000)
cd frontend
npm run dev
```

Site: http://localhost:3000 · Admin: http://localhost:3000/admin/login (`admin@novabloom.example` / `editor@novabloom.example`, password = `SEED_ADMIN_PASSWORD`).

## Real database

Create a MySQL database, copy `backend/.env.example` to `backend/.env`, fill it in, then `npm run seed` (creates tables and one admin, using `SEED_ADMIN_PASSWORD`) and `npm run build && npm start`. Frontend: copy `frontend/.env.example` to `.env.local`.

## Quality gates

```powershell
cd backend;  npm run typecheck; npm test
cd frontend; npm run lint; npm run typecheck; npm test; npm run build; npm run test:e2e
```

## Free hosting on Cloudflare (Workers + D1 SQL)

Runs on the **Cloudflare Free plan** as a single Worker (`novabloom`) serving static Next.js assets (`frontend/out/`) plus the `/api/*` backend (`backend/src/worker.ts`) backed by **Cloudflare D1 (SQLite SQL)** and optional **Resend** HTTP email.

1. **Create a D1 SQL database** in **Cloudflare Dashboard → Storage & Databases → D1 SQL Database → Create** (name: `novabloom-db`).
2. **Tables and starter content are applied automatically** on `wrangler deploy` via the `migrations/` folder (wired in `wrangler.jsonc` → `migrations_dir`). No manual D1 Console steps are needed for a fresh database.
   - The migration files are mirrors of `backend/src/schema.d1.sql` and `backend/d1/seed.sql` — keep them in sync if you change the schema or seed.
   - If a database was already created but never had the tables (every `/api/*` returns 500 `{"error":"Something went wrong"}`), run once: `npx wrangler d1 execute novabloom-db --remote --file migrations/0001_schema.sql && npx wrangler d1 execute novabloom-db --remote --file migrations/0002_seed.sql`, then redeploy.
3. **Copy your D1 Database ID** into `wrangler.jsonc` (`"database_id": "<your-id>"`), then commit and push to GitHub.
4. **Connect GitHub in Cloudflare Dashboard → Workers & Pages → Create → Import a repository**:
   - **Build command:** `npm run cf:install && npm run cf:build`
   - **Deploy command:** `npm run cf:deploy`
   - **Environment Variables / Secrets** (under Worker Settings → Variables and Secrets):
     - `JWT_SECRET`: random 32+ character secret
     - `SEED_ADMIN_EMAIL`: `admin@novabloom.example` (or your admin email)
     - `SEED_ADMIN_PASSWORD`: choose a strong 11+ character password (used on your first `/admin/login` sign-in to create the first admin user in D1; you can remove it after signing in once)
     - `SITE_URL`: your live site URL (e.g. `https://novabloom.<subdomain>.workers.dev` or custom domain)
     - `NEXT_PUBLIC_SITE_URL`: same URL (Build variable)
     - `RESEND_API_KEY` *(optional)*: free Resend API key for emails (`ADMIN_ALERT_EMAIL` / `MAIL_FROM` set in `wrangler.jsonc`)
   - **Bindings:** ensure D1 database `DB` is bound to `novabloom-db`.
5. **Note on live CMS edits:** Public marketing pages are statically exported into `frontend/out/`. After editing public services/pricing/blog/projects in `/admin`, trigger a redeploy in Cloudflare (or set build env `API_URL` to your Worker URL so rebuilds fetch the latest D1 content). `/admin`, forms, image uploads (stored chunked in D1 SQL), analytics, and `/audit/<token>` reports are all live without rebuilding.

## Hosting on GoDaddy / cPanel

A GoDaddy domain can point at any host. The code needs **Node.js 20+** for two processes (Next.js and Express) plus MySQL.

| Option | Works? |
|---|---|
| VPS (any provider) with Node, MySQL, nginx/Caddy + PM2 | Yes, recommended. Point the GoDaddy DNS A record at the server. |
| Frontend on Vercel/Netlify-style host, API on a Node host, GoDaddy DNS | Yes. Set `API_URL` for the frontend; allow the API's MySQL to be reachable. |
| cPanel with **Setup Node.js App** (CloudLinux) | Possible: one app for `frontend` (`next start`), one for `backend`, MySQL from cPanel. Not available on most GoDaddy shared plans. |
| Plain shared cPanel (PHP only) | No, unless the frontend is switched to a static export and the API is hosted elsewhere. |

Put both apps on one domain (site on `/`, API behind the same origin or `/api`) so the session cookie stays `SameSite=Strict`. Set `NODE_ENV=production`, a strong `JWT_SECRET`, SMTP settings and `NEXT_PUBLIC_SITE_URL`.


## What the admin controls (live, no code changes)
The website has no bundled demo data. Everything below is stored in the database, edited in the admin panel and read through `/api/public/content` (cached 60 seconds). The API must be reachable when the site builds and revalidates.

| Admin screen | Controls |
|---|---|
| Services | Service pages, home cards, comparison table, footer links, SEO title/description, closing banner |
| Pricing plans | Plans per service (group = exact service name) and the Bundles group |
| Projects, Reviews, Blog posts | Portfolio (cards, filters, case studies), testimonial, blog |
| FAQs | FAQ page; tick "Short list" to show on service, services and pricing pages |
| Numbers | Home page stats (group `home`) and service results (group = service slug) |
| Team, Open roles | About team and Careers listings |
| Site lists | trusted, process, why (home), stack, timeline (web page), platforms, calendar (social page), tools (About) |
| Settings | Contact details, notifications, maintenance switch |

**Images:** Services, Projects, Blog posts, Team and Reviews have an image picker: upload a PNG, JPG, WebP, AVIF or GIF (up to 5 MB; SVG is refused for safety) or choose one of the built-in site images. Uploads are stored in `backend/uploads/` (`UPLOAD_DIR`) and served at `/api/uploads/`; back that folder up with the database. Next.js resizes and converts them to AVIF/WebP for visitors.

**Sample content:** `npm run seed` adds fictional sample projects, posts, reviews, team members and FAQ answers (`backend/src/seedSample.ts`) so the site looks complete. Replace or delete them before launch.

A section with no rows is hidden on the public site. Page headings and layout copy still live in `frontend/src/content/`. Seed rows (`npm run seed`) are placeholders to replace. Audit requests are run by the built-in SEO & AEO audit engine (`backend/src/audit.ts`); analytics are first-party and cookieless.

## Testing
- `cd backend && npm test`: API, audit engine and security attack suites (injection, auth bypass, privilege escalation, data leaks, CSRF, brute force, SSRF, oversized input, crash resistance).
- `cd frontend && npm test`: unit tests. `npx playwright test`: browser tests at 1440 and 390. If ports 3000/4000 are busy, build with `NEXT_DIST_DIR=.next-e2e API_URL=http://localhost:4100 npx next build` and run with `NEXT_DIST_DIR=.next-e2e E2E_WEB_PORT=3100 E2E_API_PORT=4100`.

## Pricing, services and plans
Plans are in INR excluding GST; the reasoning is in [PRICING-STRATEGY.md](PRICING-STRATEGY.md). Offerings are typed one per line as `Title: description | icon`. Each service page shows only the plans whose group matches that service name.

## Production start
Backend: `cd backend && npm ci && npm run build && npm start` (the build copies `schema.sql` into `dist`). It stops cleanly on SIGTERM. Run it under pm2 or systemd and put nginx in front with HTTPS; the site sets HSTS and a Content-Security-Policy.
Frontend: `cd frontend && npm ci && npm run build && npm start`, with `API_URL` set before the build.
