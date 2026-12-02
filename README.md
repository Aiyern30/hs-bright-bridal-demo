# HS BRIGHT Bridal

A bilingual KinetiqIT website demonstration for HS BRIGHT, the bridal rental and made-to-measure boutique in Sentul Point, Kuala Lumpur.

## Run locally

Use Node.js 22 or later and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Use **EN / BM** in the header, mobile menu or footer to switch languages. Start a booking at `/book-appointment/`, browse 32 illustrative designs at `/gowns/`, or open `/contact/#enquiry` for the enquiry form.

## Try the admin demo

Open `/admin/` on the same origin and in the same browser as the public demo. No sign-in is required. Use sample contact details. Submit a fitting request, open **Appointments** in the admin, and set the request to **Confirmed**, **Rescheduled** or **Cancelled**. The updated status appears under `/account/appointments/`.

Use **Settings** for business details and WhatsApp, **Availability** for closed weekdays, dated closures and preferred time windows, **Gallery** for uploads and Instagram selections, and **Reviews** for verified Google review figures. Use **Promotions** for campaign slides. Collections, gowns, packages and accessories can be added, edited and deleted. The admin, catalogue, wishlist, profile, appointment and enquiry features share this browser's local storage. A separate browser, profile, origin or device starts with its own records. Clear this site's browser data to reset the demo.

## Staff workspace

Use **Staff Login** in the boutique navigation to open `/staff/login/`. **Staff workspace** in the footer and website admin opens the same page. **Continue with Google** opens the sample staff dashboard immediately. The demo sign-in uses a sample profile and requires no Google setup. The overview remains available at `/staff/`. The overview links to appointments, clients, enquiries, orders and fittings, inventory, tasks, the staff directory, reports and settings. Try record creation and editing, the weekly appointment view, workspace search, and CSV reporting.

The staff workspace uses fictional sample records and stores demo edits in browser session storage. Changes stay within the browser tab and are independent of the storefront's demo appointment and enquiry forms. Reset the sample workspace from staff settings.

## Deploy

1. Run `npm ci`.
2. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin and leave `NEXT_PUBLIC_WHATSAPP_NUMBER` empty unless the merchant confirms it. Both values are read at build time.
3. Run `npm run build`.
4. Publish `out/` with a static host that serves directory index files and uses `404.html` for unknown paths.
5. For the local production export, run `npm run start -- --listen 3000`.

For GitHub Pages, build with the origin and project path shown below. The deployed `gh-pages` branch contains the contents of `out/` and an empty `.nojekyll` file. The Pages publishing source is the root of that branch.

```sh
NEXT_PUBLIC_SITE_URL=https://aiyern30.github.io NEXT_PUBLIC_BASE_PATH=/hs-bright-bridal-demo npm run build
```

## Implementation

The App Router prerenders the routes in English and Bahasa Malaysia. `lib/content.ts` owns seed data, `lib/routes.ts` owns the route inventory and page copy, and `lib/store.ts` is the browser persistence boundary. Local-only records created through admin use a query-string detail link on the appropriate prerendered catalogue route. A future Supabase implementation can replace the persistence boundary and use database-backed detail routes, merchant authentication and row-level security, shared uploads, and appointment notifications.

The UI uses TypeScript, React, Tailwind, Radix, Motion, Lucide, React Hook Form and Zod. WebP assets are delivered through Next Image, with local fonts through Next Font. The booking calendar uses Malaysia dates and the default Friday closure. Time windows indicate preferences for a request.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

- [Actual test results](docs/TEST-RESULTS.md)
- [SEO implementation](docs/SEO.md)
- [Business information to confirm](docs/BUSINESS-INFORMATION.md)
- [Image provenance and generation prompts](docs/IMAGE-PROVENANCE.md)
