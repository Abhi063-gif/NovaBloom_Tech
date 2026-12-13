# NovaBloom — Project Rules (STRICT)

NovaBloom is a digital-marketing agency website (Web Development, SEO & AEO, Social Media Management) plus an admin panel. These rules are mandatory. If a request conflicts with them, stop and ask; never silently deviate. If a rule here is missing or unclear, ask instead of guessing.

## 0. Source of truth (in this order)
1. The user's latest instruction in chat.
2. The Figma file (key `d483ff7Q2KVSqn5MePwsyi`). Pages: Foundations `0:1` (brand kit boards 01–16, Developer notes, assets), Components `1:2`, Website Pages `1:3`.
3. This file.
4. The Developer notes frame on the Foundations page (data model, tokens, behaviour, forms, TBD list).

Never invent a colour, font, spacing value, copy, route or feature that is not in these sources. If the Figma design and this file disagree, tell the user and wait.

## 1. Colour — ONLY these 8 tokens
| Token | Hex | Use |
|---|---|---|
| navy | `#01214D` | Headings, body text, footer, admin sidebar |
| blue | `#244A87` | Buttons, links, outlines |
| sky | `#6D8CC8` | Icons, decoration, chart bars |
| coral | `#FF6B5B` | Main CTA, highlights, active nav, the accent word |
| tint | `#E8EEF8` | Alternate sections, cards |
| bg | `#F7F9FC` | Page background |
| muted | `#5B6475` | Secondary text |
| line | `#DCE3EE` | Borders, dividers |

Rules:
- Define them once as CSS variables / theme tokens (`--color-navy` etc.). Components reference tokens only. No raw hex, `rgb()`, `hsl()`, named colours, or Tailwind default palette colours (e.g. `blue-500`, `gray-200`) anywhere outside the token definition file.
- Signature gradient: navy → blue at 135°. This is the only gradient. For hero and CTA backgrounds, always with a coral action on top.
- No pink, green, gold, purple, or any other hue. No pure black or pure white text; use navy / bg.
- Coral is at most ~6% of any layout: one primary coral action per view.
- Contrast: coral and sky are NEVER used for small body text on light backgrounds (coral on bg is 2.7:1, sky on bg is 3.2:1). Use them for accents, large display words, icons and decoration only. Body text is navy or muted.
- Dark theme is not part of the design. Do not add one.

## 2. Typography — two fonts only
- **Fraunces** (serif): hero (Bold), H1 (Bold), H2 (SemiBold), quotes (Italic), and the accent word (SemiBold Italic, coral). NEVER for body, buttons, nav, labels, forms or the admin UI.
- **Sora** (sans): everything else. Body 400, H3 600, buttons/nav 600, stats 700, small labels 600 uppercase.
- Load only these two families via `next/font` (or self-hosted `@font-face`), with `font-display: swap`. No other fonts, no system-font stacks as a design choice (fallbacks only).

| Style | Font | Size / line-height |
|---|---|---|
| Display / Hero | Fraunces Bold | 64 / 68 |
| H1 | Fraunces Bold | 48 / 56 |
| H2 | Fraunces SemiBold | 40 / 48 |
| H3 | Sora SemiBold | 20 / 28 |
| Body Large | Sora Regular | 18 / 29 |
| Body | Sora Regular | 16 / 26 |
| Body Small | Sora Regular | 15 / 24 |
| Button | Sora SemiBold | 15 / 20 |
| Nav | Sora SemiBold | 14 / 20 |
| Label / Tag | Sora SemiBold, UPPERCASE, +8% letter-spacing | 12 / 16 |
| Stat number | Sora Bold | 56 / 60 |
| Quote | Fraunces Italic | 28 / 40 |
| Accent word | Fraunces SemiBold Italic, coral | inherits heading size |

- **One accent word per heading** (hero, H1, H2): exactly one word, normally the last, set in Fraunces SemiBold Italic + coral. Never two, never none on a marketing heading. Example: "Websites that work. Brands that *bloom.*"
- Use sentence case for headings and copy. Labels are the only uppercase text.
- Mobile scales the type down proportionally (use clamp). Keep the same families and weights.

## 3. Shape, spacing, layout
- Radii: inputs 12 · cards 16 · panels 20 · hero cards 28 · buttons, chips and pills fully rounded (999). Never sharp corners; never any other radius.
- Borders are 1px `line`. Shadows are soft navy-tinted only (e.g. `0 10px 24px rgba(1,33,77,.15)`); no hard or black shadows.
- Desktop frames are 1440 wide, mobile 390. Use the layout, grid, container width and breakpoints given in the Developer notes frame; if tablet is needed it is NOT designed yet, so ask before inventing it.
- Spacing: use a 4px base scale (4, 8, 12, 16, 24, 32, 48, 64, 96). No arbitrary pixel values.
- Alternate section backgrounds between `bg` and `tint`. Footer and admin sidebar are navy.
- Icons: outline, 1.8px stroke, round caps, 24px grid, navy (sky or coral only for emphasis), in a 64px rounded tile when used as a feature icon.

## 4. Components (match the Figma components)
- Buttons: primary = coral fill, navy label; secondary = blue outline (ghost), blue label; dark = navy fill, bg label. Pill shaped, Sora SemiBold 15.
- Chips: selected = blue fill with bg label; unselected = 1px `line` border, navy label.
- Status pills: new = coral, contacted = blue, won = navy, hidden = line/muted.
- Inputs: bg fill, 1px `line` border, radius 12, uppercase 11px blue label above.
- Nav: navy glass pill with the horizontal dark logo, links in bg, "Book a Call" coral button.
- Reuse one component per pattern. Do not duplicate a component with different styling. Build the shared ones (Nav, Footer, Button, Card, Chip, Input, Pill, CTA band, Section header) first, then pages.
- Every interactive element needs hover, focus-visible (visible 2px blue/coral ring) and disabled states, even where the Figma frame shows only the default. Keep them on-palette.

## 5. Logos and assets
- Logos live in `novabloom-logos/` (SVG for web, transparent PNGs). Header: `horizontal-color` on light, `horizontal-color-on-dark` on navy. Favicon/avatar: `symbol`. Never redraw, recolour, stretch or re-typeset the logo.
- Photos: use the exported assets from the Figma Foundations page (hero flower, wave backdrop, service covers, projects, team). They are AI-generated placeholders; keep them behind a single `/assets` path so they can be swapped, and flag them in the final report.
- Images: `next/image` (or equivalent) with explicit width/height, `alt` text, lazy-load below the fold, WebP/AVIF. Centre-aligned text over images needs a navy overlay at 45–60%.

## 6. Motion
Use the installed skills (`gsap-*`, `react-view-transitions`, `figma-implement-motion`, `impeccable`) and follow these limits:
- Motion supports the content; it never decorates it. Default entrance: fade + 12–24px rise, 400–600ms, `power2.out`/`cubic-bezier(.22,1,.36,1)`, stagger 60–100ms.
- Allowed: section reveals on scroll, hero entrance, count-up stats, card hover lift (translateY −4px + shadow), button hover, nav active state, page/route transitions, accordion/FAQ open, marquee of logos if the design has it.
- Animate `transform` and `opacity` only. Never animate width/height/top/left/box-shadow blur on scroll.
- Always respect `prefers-reduced-motion` (no movement, instant states). Use `gsap.matchMedia()` or a CSS media query.
- No parallax that moves text, no autoplay loops over body content, no bounce/elastic easing, no animation longer than 800ms (hero timeline up to 1.4s total is the only exception).
- If Figma contains a motion spec for a node, implement that exactly (use `figma-implement-motion`); otherwise use the defaults above.

## 7. How to build from Figma (workflow — do not skip)
1. Before reading any frame, invoke `figma-design-to-code`. Read the frame with `get_design_context` (with screenshot) for the exact `fileKey`/node id. Treat the screenshot as the visual target.
2. Adapt the output to this project's stack and tokens. Convert absolute positioning to flex/grid. Replace any hex or font in generated code with tokens from sections 1–2.
3. Reuse an existing component before creating a new one.
4. Build desktop and mobile together from the matching frames (Web Desktop 1440 / Web Mobile 390; Admin Desktop 1440 / Admin Mobile 390). Frame names follow `Web / Desktop / Pricing`, `Admin / Mobile / Delete post (confirm)`, etc.
5. Check your work against the screenshot before saying "done": layout, spacing, colour, font, accent word, radius, states, mobile. List any difference you could not match.
6. Run lint, type-check and build. Do not report success while any of them fails.
7. For design review run `impeccable` (critique/audit) and `web-design-guidelines`; for code quality use `react-best-practices` and `composition-patterns`.

## 8. Pages and scope
Build only what exists in Figma. Website: Home, Services (+ the three service pages), Portfolio (+ project pages), Pricing, Free audit, Blog (+ category and post), About, Contact, FAQ, Careers, Privacy Policy, Terms, Cookie Policy, thank-you pages, 404 if designed, mobile menu, cookie banner. Admin: Login, Dashboard, Analytics, Services, Projects, Reviews, Posts, Leads, Audit requests, Subscribers, Users, Settings, with their add/edit forms and delete-confirmation dialogs. Email templates: 3 (680px wide). Use the clickable screen index in the Developer notes frame as the route map.

Not designed yet (ask first, never improvise): tablet layouts, toasts, loading/skeleton/empty/error states, cookie preferences panel, admin Packages/pricing screen, forgot-password / 2FA / failed-login screens, filled edit forms.

## 9. Copy and content
- Use the copy that is in Figma, verbatim. Placeholders in Figma (e.g. author "NovaBloom Team", demo names, phone numbers, `hello@novabloom.com`) stay clearly marked as placeholders in a single content file (`content/` or a CMS seed), never scattered in components.
- Voice: clear, confident, warm, curious. Numbers over adjectives. Each page ends with one clear next step. Do not write new marketing claims, statistics or testimonials; if copy is missing, put `TODO(copy)` and report it.

## 10. Engineering standards
- Stack (confirmed from the Figma Developer notes and the user's go-ahead on 2026-12-12): **Frontend** `frontend/` = Next.js (App Router) + TypeScript strict + Tailwind CSS v4 (tokens in `src/app/tokens.css`) + GSAP via `useGSAP`. **Backend** `backend/` = Express + TypeScript + MySQL (`mysql2`), zod validation, JWT in an httpOnly SameSite=Strict cookie. **Tests** Vitest (both), Supertest (API), Playwright + axe (E2E at 1440 and 390). Do not install a UI kit (MUI, Chakra, Bootstrap, shadcn defaults) that brings its own palette or radii.
- Layout of the repo: `assets/` Figma exports and logos (never edited by code) · `frontend/src/content/` all copy and placeholders · `frontend/src/components/` shared components · `frontend/src/admin/` admin panel (config-driven `ResourcePage`) · `frontend/public/assets/` WebP/AVIF built by `npm run assets` (swap images here) · `backend/src/schema.sql` MySQL schema.
- Commands: frontend `npm run dev | build | lint | typecheck | test | test:e2e` · backend `npm run dev | dev:memory (no MySQL) | build | typecheck | test | seed`. `build`, `lint`, `typecheck`, `test` and `test:e2e` must all pass before reporting done.
- Content rule: copy that Figma leaves empty is `TODO(copy)` in `src/content/*`; pages with unfinished copy are `noindex` and left out of the sitemap until written.
- Type sizes: where Figma and the §2 table differ, Figma wins (Home hero 88, final CTA 72). Hero and section sizes use `clamp()`.
- TypeScript strict. No `any` without a comment. No unused code, no commented-out blocks, no `console.log` left in.
- Semantic HTML (one `h1` per page, landmarks, real `button`/`a`), keyboard accessible, WCAG 2.2 AA, visible focus, alt text, form labels, `aria-*` where needed. Target Lighthouse ≥ 95 for accessibility, best practices and SEO; performance ≥ 90 on mobile.
- SEO is the product: unique `title` and meta description per page, Open Graph tags, canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD (Organization, Service, FAQPage, BlogPosting, BreadcrumbList) where the page type fits. Keep the AEO angle: clear question-and-answer headings and FAQ markup.
- Forms: client + server validation, honeypot or equivalent spam protection, clear error text, success state matching the thank-you pages. Never put secrets in the client bundle; use environment variables and a `.env.example`.
- Admin: authenticated routes only, server-side authorisation checks, CSRF protection, confirm dialogs for every delete (as designed). No real credentials in the repo; use clearly fake seed data.
- Data model, field names and statuses come from the Developer notes frame. Do not rename them.
- Keep files small and named by feature. Small commits. Never commit `node_modules`, `.env`, build output or logs.

## 11. Behaviour of the assistant
- Smallest change that fully solves the task (`ponytail`). No speculative features, abstractions or dependencies. Ask before adding any dependency.
- Before a large build, state the plan (components, routes, tokens) in a few lines and wait for a go-ahead.
- Never delete or overwrite the user's files, the Figma file, or the logo/assets folders without asking. Never push, deploy, send email or publish without explicit permission.
- Report honestly: what is done, what is verified (and how), what is not done, and every deviation from Figma or these rules.

## 12. Definition of done (checklist for every page/component)
- [ ] Matches the Figma frame at 1440 and 390 (screenshot-compared)
- [ ] Only the 8 colour tokens, only Fraunces + Sora, only the allowed radii
- [ ] Exactly one coral italic accent word per marketing heading
- [ ] Reuses shared components; hover / focus / disabled states present
- [ ] Motion follows section 6 and respects reduced motion
- [ ] Accessible, SEO metadata present, no console errors
- [ ] Lint, type-check and build pass
- [ ] Deviations and TODOs listed to the user

## 13. Live content and security notes
- Posts, projects, reviews, contact settings and maintenance mode come from the API via `frontend/src/lib/cms.ts` with the static `content/` files as fallback. Page views are anonymous and skipped when the visitor chose essential-only cookies.
- The audit fetcher (`backend/src/audit.ts`) must keep refusing private, loopback and link-local addresses, including IPv6 literals and redirects. `backend/test/security.test.ts` covers this; keep it green.
