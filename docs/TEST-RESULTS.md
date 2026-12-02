# Test results

Run on 2 December 2026 against the production static export. Node.js 24.18.0, Next.js 16.4.6, Playwright 1.65.2 and Chromium.

| Check | Result |
| --- | --- |
| `npm run lint` | Passed with no warnings or errors |
| `npm run typecheck` | Passed |
| `npm run build` | Passed with the hosted canonical origin configured |
| `npm run test:e2e` | 16 passed in 20.8 seconds |
| Responsive browser checks | Six representative routes at 390, 768 and 1440 pixels with zero horizontal overflow and zero JavaScript page errors |
| Homepage visual review | Desktop and mobile screenshots inspected. Mobile hero crop adjusted and rechecked |
| Impeccable design detector | No findings |

The browser suite checked all 192 English and Bahasa Malaysia page URLs. It also checked the custom 404, canonical, Open Graph, noindex, structured data, sitemap, robots directives and footer attribution. Interaction coverage included hero controls, pointer movement into the Collections menu at 1134 × 775, menu keyboard and outside-click dismissal, mobile navigation, search, language switching, colour and size filters, wishlist persistence, lightbox keyboard navigation and zoom, package detail and WhatsApp copy fallback, enquiry submission and status tracking, admin collection CRUD and settings, media upload and order, profile persistence, and the nine-step fitting request with Friday closure, validation and admin confirmation, reschedule and cancellation.

WhatsApp configuration was tested with a synthetic number by inspecting its generated link. Appointment and enquiry tests used dummy contact details in browser storage. No messages were sent.

The staff release also exercised sample record creation, editing and deletion, browser-tab persistence, appointment week navigation, workspace search, CSV export, settings and reset. Storefront checks covered scroll-triggered entrances and reduced motion. Staff dashboard, directory and Collections menu layouts were inspected at desktop and mobile sizes.

The picker audit found no native date or time inputs in the application. Chromium checks covered minute-precise staff time selection, required-field validation, mobile calendar navigation and clearing, and public booking time windows. The Bahasa Malaysia date and time controls also passed a WebKit check at 390 pixels.

Demo sign-in was verified in English and Bahasa Malaysia on desktop and mobile. The Continue with Google link opened the local staff dashboard with a sample profile and generated zero external requests.

The Staff Login entry was checked in the desktop header and mobile menu in both languages, across fourteen widths from 320 to 1440 pixels. The sign-in test opens the demo through the new navigation entries.
