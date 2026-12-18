# Abdulrahman Abulail — Portfolio

A bilingual English / Arabic portfolio built with Next.js 16, React 19, TypeScript, and Neon. The public site has a full-width monochrome hero, animated PNG portrait, dedicated skills section, separate Projects and Contact pages, and a shared footer containing private star ratings. Motion includes scroll reveals, pointer parallax, a subtle orbit, entrance transitions, and hover effects; reduced-motion preferences disable them. The public theme lives in `src/components/portfolio-theme.css`, with the hero in `src/components/hero.tsx` and `src/components/hero.css`.

The hero circle has an irregular white studio-lamp glow, while restrained gold accents appear only in the sections and footer. Header and footer branding use an original illustrated portrait emblem at `public/images/brand-portrait.png`, generated with the built-in image editor; its final prompt is in `output/imagegen/brand-portrait-prompt.txt`. Reduced motion keeps the lamp steadily lit.

The hero content now spans the viewport with smaller edge spacing. The portrait is fully opaque, has no fading mask, and sits above a circular backdrop with a hard-cut broken-neon animation. A six-stage interactive work map explains discovery, planning, design, development, testing, and delivery, with autoplay and pause controls.

Projects appear in a responsive image grid. Each opens a dedicated detail route with a gallery, enlargeable images, implementation features, and a full project description. Project content is loaded from Neon Postgres through `src/lib/projects.ts`. All 24 supplied screenshots and the existing voice-system concept are stored in Neon Object Storage. Only that voice-system concept is labeled illustrative; the delivery application is marked in progress and has no invented screenshot.

Project plans appear on Home, Contact, and Pricing: a business website for ILS 300, an online store for ILS 700, and custom projects by discussion. Prices are project prices, not recurring subscriptions. Plan links carry `?plan=website|ecommerce|custom` into the contact form and prefill the enquiry. Project detail enquiries use `?project=<slug>`. These selections survive language changes. No payment is taken on the site.

## Run locally

```powershell
npm.cmd install
npm.cmd run build
npm.cmd start
```

- English: http://localhost:3000/en
- Arabic: http://localhost:3000/ar
- Projects: http://localhost:3000/en/projects and http://localhost:3000/ar/projects
- Project details: `/en/projects/catalog-platform`, `/en/projects/voice-call-center`, and `/en/projects/whatsapp-automation` (also available under `/ar`)
- Pricing: http://localhost:3000/en/pricing and http://localhost:3000/ar/pricing
- Contact: http://localhost:3000/en/contact and http://localhost:3000/ar/contact
- Admin: http://localhost:3000/admin

The requested administrator was provisioned in Neon Auth. Use the credentials you supplied. They are stored only in your local, gitignored environment file for setup and testing; they are not embedded in the app bundle.

For development, run `npm.cmd run dev`. On shells without the Windows PowerShell execution-policy restriction, `npm` works in place of `npm.cmd`.

## Connected Neon backend

Project `aged-glade-37790054`, branch `production`, region `aws-us-east-2`.

| Service | Application use |
| --- | --- |
| Postgres | Bilingual project catalog, image metadata, visitor sessions, download events, messages, ratings, admin authorization, and persistent rate limits |
| Neon Auth | Email/password login, session restoration, and sign-out |
| Object Storage | CV in the private `assets` bucket; fetched through the download handler |
| Realtime | Authorized sealed live queries invalidate the dashboard when events, messages, and ratings change |
| Functions | Protected `insights` function connects to Postgres; aggregate AI insights are ready for activation |
| AI Gateway | Disabled by request because this project is on the Free plan; requires a paid plan and gateway credits |

Neon deployment provisions backend services. Next.js frontend hosting is separate; the app is running locally until deployed to a Next.js host such as Vercel.

## Setup and repeatable commands

Neon configuration lives in `neon.ts`. CLI installation through the global npm path initially failed in the restricted environment; the requested fallback, `npx neon@latest`, is available. `.env.local` contains the pulled variables and generated application secrets. Never commit it.

```powershell
npx.cmd neon@latest deploy --env .env.local
npm.cmd run db:migrate
npm.cmd run setup:admin
npm.cmd run setup:storage
npm.cmd run verify:services
```

The migration is additive and idempotent. It creates only `portfolio_*` tables. `setup:admin` authenticates the supplied account before authorizing its exact Neon user ID; knowing an email address is insufficient to grant access. It needs `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`.

To verify browser flows with the production server running:

```powershell
npx.cmd playwright install chromium
node --env-file=.env.local node_modules/@playwright/test/cli.js test
```

The integration test uses the real connected services and creates a labeled test message, rating, visit, and download. Run it against a development branch when doing future development. Screenshots are generated under `test-results/` and are gitignored.

To remove only the labeled E2E records afterward: `node --env-file=.env.local --import tsx scripts/cleanup-e2e.ts`. This also resets rate limits for local test clients. Function URLs use `functionBaseUrl("insights")` from `@neon/env`, derived from `NEON_BRANCH_ID` and `NEON_FUNCTION_HOST_SUFFIX` written by the current CLI.

## Dashboard and measurement

- Unique visitors are distinct first-party visitor IDs, stored in a one-year HttpOnly cookie. They are anonymous browser IDs, not identified people; cleared cookies and other devices count separately.
- Visits are deduplicated into 30-minute browser sessions. Language changes and reloads within a session do not add visits. Automated clients can still affect counts.
- CV downloads count successful PDF download responses, rather than proving a user saved or opened the document.
- The chart shows fourteen UTC calendar days; totals are all time.
- Message and rating lists show the latest 100 entries; visitor history shows the latest 50 sessions. Aggregate totals include the entire database.
- Messages can be opened, marked read/unread, searched, and answered through your email app. Ratings support filtering and private comments. Visitors can update their rating from the same browser.
- Raw IP addresses are not stored. A server-secret HMAC is used for hourly rate-limit keys. Referrers are reduced to hostnames.
- Live updates have a visible connection state and a manual refresh button for outages. Auth is checked on every protected API call and live-query renewal.

## Assets and content

- `src/lib/content.ts`: English and Arabic interface copy, experience, and services. Project descriptions, features, status, live URLs, and image metadata come from Neon Postgres.
- `public/images/portrait.png`: supplied workspace portrait asset.
- `public/images/portrait-cutout.png`: transparent hero cutout created with the built-in image editor from the supplied JPG; the original photo remains in the About section. Edit prompt: `output/imagegen/portrait-cutout-prompt.txt`.
- `public/media/hero.mp4`: preserved optimized video asset; no longer rendered or downloaded by the hero.
- Original video and CV are preserved in the project root.
- The CV download uses `portfolio/Abdulrahman-Abulail-CV.pdf` in Neon Object Storage. Replace the local source PDF and run `setup:storage` to update it.
- GitHub and LinkedIn links were extracted from the provided PDF.
- Project screenshots come from the supplied folders; originals are preserved locally as import sources. The existing voice-system concept is explicitly labeled illustrative. No client testimonials or invented results are included.

## Public deployment

1. Deploy this directory to a Next.js hosting service.
2. Set the server environment variables from `.env.local` in the hosting provider, including the generated cookie, analytics, and origin secrets. Admin setup credentials are not required by the running production app.
3. Set `APP_URL` to the public HTTPS origin and rebuild the app.
4. Add that origin to Neon Auth trusted domains: `npx neon@latest neon-auth domain add https://your-domain.example`.
5. Add that origin to `preview.realtime.allowedOrigins` in `neon.ts`, then run `npx neon@latest deploy --env .env.local --update-existing` after reviewing its diff.
6. Smoke-test sign-in, CV download, form submission, and live updates on that domain.

## Enable AI insights later

After upgrading Neon and adding AI Gateway credits, set `ENABLE_AI_GATEWAY=true`, then run `npx neon@latest deploy --env .env.local`. Deploy pulls the gateway variables. Mirror the new settings to the app host and restart/redeploy the app. The existing `insights` function selects an enabled model from the live catalog and sends only aggregate counts, never visitor messages or personal details. Test an actual generation after enabling; inference could not be verified on the Free plan.

## Neon project catalog

Eight projects are published in both languages: Kataloji, AI Chatbot & Web Dashboard, 1bio, Online Store Demo, Sales Management System, WhatsApp & Telegram AI Chatbots, AI Voice Call-Center System, and the in-progress Flutter delivery application. Existing project URLs remain valid.

- Editorial import source: `scripts/project-content.ts`; database migration: `scripts/project-schema.sql`.
- `portfolio_projects` stores both languages, features, descriptions, status, ordering and live URLs. `portfolio_project_images` stores image keys, dimensions, localized captions, ordering and SHA-derived IDs.
- `npm.cmd run import:projects` uploads images with content-addressed keys, verifies every image byte-for-byte, then transactionally upserts records. It is repeatable and preserves unrelated project records. Run it again after editing the source descriptions or galleries.
- `npm.cmd run verify:projects` performs read-only storage/content verification.
- `src/lib/projects.ts` loads the catalog on the server, caches it for 60 seconds and passes localized records to the UI. No database or storage secrets are sent to the browser. After an import, allow up to 60 seconds or restart the server to refresh cached content.
- `/api/project-images/[id]` serves only registered project images from the existing private `assets` bucket. It uses immutable browser/CDN caching, ETags and the Next image optimizer; it cannot retrieve arbitrary object keys or the private CV.
- The importer preserves original screenshot bytes and captions all 24 supplied images. The voice concept adds one image, for 25 total. Delivery has a development placeholder instead of a gallery.
- Project galleries support thumbnail selection, enlargement, keyboard arrows and Escape. The provided public project URLs appear as external links, and project enquiries prefill the contact subject.
- Updating project content is currently done through the import command or Neon database; no project editor was added to the analytics dashboard.
