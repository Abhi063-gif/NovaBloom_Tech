# Screens added beyond the Figma file

The Figma file (key `d483ff7Q2KVSqn5MePwsyi`) could not be edited when these were built (the Figma tool-call limit on the Starter plan was reached), so they were designed directly in code using the project's tokens and components. Each entry says what to draw in Figma so the file catches up. Frame names follow the existing convention.

## Website
| Route | Frame to add | What it shows |
|---|---|---|
| `/audit/[token]` | `Web / Desktop / Audit report` + Mobile | Hero with score, 256px ring gauge (coral on line), numbered quick-win cards, 2-column grid of check cards with Pass / Improve / Fix pills, CTA band |
| `/unsubscribe` | `Web / Desktop / Unsubscribe` + Mobile | Hero "Unsubscribe", one confirm button, success and invalid-link messages |
| Cookie preferences | `Component / Cookie preferences` (desktop, mobile sheet) | Modal with Essential (locked on) and Analytics (toggle) rows, Cancel and Save choices |
| Empty state | `Component / Empty state` | 64px icon tile, H3, muted text, optional ghost button. Used on Blog and Portfolio when a list is empty |
| Home: services at a glance | section in `Web / Desktop / Home` | 3D card stack (site, ranking chart, social post) beside three service link cards |
| Portfolio: client reviews | section in `Web / Desktop / Portfolio` | Tinted section, three review cards with stars, quote (Fraunces italic), avatar and name |

## Admin
| Route | Frame to add | What it shows |
|---|---|---|
| Lead drawer | `Admin / Desktop / Lead detail drawer` (exists in Figma; code now matches) | Right drawer: status pill, details list, message, Reply by email, Call, Move to chips |
| `/admin/media` | `Admin / Desktop / Media` + Mobile | Upload button, 4-column image grid, copy link and delete, delete confirmation |
| Image picker | `Component / Image picker` | 144x96 preview, Upload/Replace, Remove, "choose a site image" select, hint text |
| `/admin/packages`, `/faqs`, `/numbers`, `/team`, `/jobs`, `/lists` | one list + one form frame each | Same table and form pattern as Reviews |
| Dashboard: website counters | section in `Admin / Desktop / Dashboard` | Editable home numbers, "Count projects" toggle |
| `/admin/forgot`, `/admin/reset` | `Admin / Desktop / Forgot password`, `Reset password` | Same card as Login |

## Emails (680px, `backend/src/emailTemplates.ts`)
Lead alert, lead auto-reply, audit report (with link to the web report) and newsletter confirmation are now HTML. They use inline styles because email clients ignore CSS variables; the 8 brand colours are declared once at the top of the file.

## Not built on purpose
Two-factor sign-in and failed-login lockout screens (no spec yet), tablet layouts (not designed), and a skeleton loading screen (a Suspense `loading.tsx` caused hydration errors earlier).
