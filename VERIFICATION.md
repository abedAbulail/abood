# Verification — 18 December 2026

## Neon project catalog and supplied screenshot import

```text
npm.cmd run build: passed (including /api/project-images/[id])
npm.cmd run import:projects:
PASS: 8 bilingual project records and 25 image records verified in Neon Postgres.
npm.cmd run verify:projects:
PASS: catalog-platform: 6 images verified byte-for-byte in Neon Object Storage.
PASS: chatbot-web-dashboard: 5 images verified byte-for-byte in Neon Object Storage.
PASS: 1bio: 2 images verified byte-for-byte in Neon Object Storage.
PASS: online-store-demo: 3 images verified byte-for-byte in Neon Object Storage.
PASS: sales-management: 2 images verified byte-for-byte in Neon Object Storage.
PASS: whatsapp-automation: 6 images verified byte-for-byte in Neon Object Storage.
PASS: voice-call-center: 1 images verified byte-for-byte in Neon Object Storage.
PASS: delivery-mobile-app: 0 images verified byte-for-byte in Neon Object Storage.
PASS: 8 bilingual project records and 25 image records verified in Neon Postgres.
npm.cmd run test:e2e: 2 passed (1.4m)
```

Project content now comes from Neon Postgres rather than client-side hardcoded project records. All 24 supplied screenshots and the previous voice-system concept are stored as their original bytes in the private Neon assets bucket. Server routes serve registered image IDs with immutable caching and ETags; no credentials or arbitrary object keys are exposed. Descriptions, feature lists, gallery captions and dimensions, status and public project links are stored in the database. Original local screenshots remain as import sources.

The browser project test visited all eight projects in English and Arabic, decoded gallery images from the Neon-backed endpoint, changed thumbnails, opened lightboxes, used keyboard arrows and Escape, checked ETag 304 responses, verified mobile overflow, checked unknown-image/project 404s, and confirmed the project enquiry subject is prefilled. The existing auth, CV, contact, rating, analytics and live dashboard test also passed. Desktop and mobile screenshots were visually reviewed. Labeled integration-test submissions were removed afterward.

The Flutter delivery application is explicitly in progress with no supplied screenshots. The voice project's old concept remains labeled illustrative. Demo sales metrics are identified as demo data. No additional technology stack, payment integration or business results were inferred from screenshots. Public deployment remains pending; local app and deployed Neon services were tested.

## Earlier layout, workflow, project gallery, and pricing update

```text
npm.cmd run build: passed
New routes: /[lang]/pricing and /[lang]/projects/[slug]
Layout checks: 28 passed (7 page types × EN/AR × desktop/mobile)
npm.cmd run test:e2e: 1 passed (22.1s)
```

Additional browser checks verified the full-width hero content, an opaque portrait without a CSS mask, actual lamp on/off opacity levels with discrete timing, workflow autoplay and pause, selectable workflow stages, decoded project thumbnail images, custom-plan enquiries preserved across languages, gallery enlargement, and a 404 for an unknown project slug. The integration test checked website and ecommerce plan prefill, switching plans on the Contact page, 300/700 ILS prices, project detail navigation, CV download, contact submission, private ratings, and live admin updates. Labeled test submissions were cleaned up afterward.

Project images remain clearly labeled illustrative concepts. The gallery supports a single image and multiple images; the currently available previews provide one image for each project. Pricing cards start an enquiry and do not collect payments.

## Latest public site update

The public hero now spans the full viewport width with a consistent black-and-white theme. Projects and Contact have dedicated English and Arabic routes. Home includes six CV-based skills groups, while the shared footer includes navigation, contact links, and the private rating form. Entrance, scroll, hover, portrait, and pointer animations support reduced-motion preferences.

Validation after this update:

```text
npm.cmd run build: passed, including /[lang]/projects and /[lang]/contact
Layout smoke checks: 12 passed (Home, Projects, Contact × EN/AR × desktop/mobile)
npm.cmd run test:e2e: 1 passed (20.1s)
```

The browser integration test navigated between the new pages, opened project details, submitted the Contact form and footer rating, verified the CV download, and confirmed database totals and live admin updates. Public-only styles do not change the admin dashboard theme.

The Next.js frontend runs locally. Neon backend services are deployed to project `aged-glade-37790054`, production branch `br-morning-lake-bdbq7yfl`, in `aws-us-east-2`.

## Production build

```text
> npm.cmd run build
▲ Next.js 16.5.3 (Turbopack)
✓ Compiled successfully in 2.3s
Finished TypeScript in 708ms
✓ Generating static pages using 15 workers (10/10)
```

## Full browser integration test

```text
> npm.cmd run test:e2e
PASS: Auth sign-in/out, wrong-password handling, session restoration,
private API authorization, EN/AR RTL, mobile layout, video playback,
PDF storage download, database events, contact, ratings, and Neon Realtime updates.
1 passed (19.8s)
```

The test ran against the production Next.js server and actual Neon services. It checked that a new visitor and download incremented totals, a reload did not create a second visit, submitted messages and ratings persisted, and the open dashboard received changes through Neon Realtime. English and Arabic were checked at desktop and 390px mobile widths. Unauthorized dashboard and live-query API requests returned 401. Wrong credentials displayed an invalid-password message. Sign-out removed access.

Screenshots from that run are in `test-results/`: `portfolio-desktop.png`, `portfolio-arabic.png`, `portfolio-mobile-english.png`, `portfolio-mobile-arabic.png`, `dashboard-desktop.png`, and `dashboard-mobile.png`. Screenshots show labeled test submissions; those records were subsequently deleted.

## Service checks after final deployment

```text
> npx.cmd neon@latest deploy --env .env.local
Utilized services: Postgres, Neon Auth, Object Storage, Functions, Realtime
Pulled 13 Neon variables into .env.local

> npm.cmd run verify:services
PASS: Postgres connection and query.
PASS: Managed Neon Auth endpoint responds.
PASS: Private CV object verified (218256 bytes).
PASS: Neon Function resolved through current env, database health 200,
      unauthorized caller 401.
SKIP: AI inference disabled by request (Neon Free plan).
```

The latest CLI changed Function routing to `NEON_BRANCH_ID` and `NEON_FUNCTION_HOST_SUFFIX`. The app now uses `functionBaseUrl("insights")` from `@neon/env`; its resolved URL was tested against the deployed Function. The production build was run again after this adjustment.

## Resolved failures and remaining limits

- PowerShell initially blocked the `npm.ps1` shortcut. Using `npm.cmd` avoided changing system execution policy.
- Global npm installation failed in the restricted environment. The requested `npx neon@latest` fallback was verified at version 9.19.3 and used for the final deployment.
- The first all-service deployment was rejected because AI Gateway requires a paid Neon plan. Following the user's choice, `ENABLE_AI_GATEWAY=false` keeps insights disabled. AI inference remains unverified; no paid plan or credits were purchased.
- Integration testing found and fixed thrown SDK credential errors, retained language direction during client navigation, and horizontal RTL overflow from a hidden honeypot field. Test selector ambiguities were also corrected. The complete browser suite passed after these fixes.
- `pg` emits a notice about future SSL-mode semantics. Current connections validate TLS certificates; no TLS validation was disabled.
- Public frontend hosting and a custom domain have not been configured. Instructions are in `README.md`.

All labeled E2E messages, ratings, and their associated visit/download events were removed after testing. Local test rate-limit keys were reset. No sample testimonials or invented portfolio statistics were seeded.
