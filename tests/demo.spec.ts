import { expect, test, type Page } from "@playwright/test";
import { routes } from "../lib/routes";
import { settings, url } from "../lib/content";

async function option(page: Page, field: string, choice: string) {
  await page
    .getByRole("button", { name: new RegExp("^" + field + "(?: |$)") })
    .first()
    .click();
  await page.getByRole("option", { name: choice, exact: true }).click();
}
async function next(page: Page) {
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

test("every exported route, metadata, sitemap, robots and 404", async ({
  request,
}) => {
  const paths = routes.flatMap((path) => [url(path, "en"), url(path, "ms")]);
  for (let i = 0; i < paths.length; i += 12)
    await Promise.all(
      paths.slice(i, i + 12).map(async (path) => {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        expect(html, path).toContain("<h1");
        expect(html, path).toContain('<link rel="canonical"');
        expect(html, path).toContain('property="og:title"');
        if (/\/staff\/login\//.test(path)) {
          expect(html, path).toMatch(/Staff sign-in|Log masuk kakitangan/);
        } else if (/\/staff\//.test(path)) {
          expect(html, path).toMatch(/Sample workspace|Ruang kerja contoh/);
        } else {
          expect(html, path).toContain(
            "Designed &amp; Developed by KinetiqIT.",
          );
        }
        if (/\/(admin|account|search|staff)\//.test(path))
          expect(html, path).toMatch(
            /name="robots" content="noindex, nofollow"/,
          );
      }),
    );
  const english = await (await request.get("/collections/nikah/")).text();
  const malay = await (await request.get("/ms/collections/nikah/")).text();
  expect(english).toContain("Nikah Collection | HS BRIGHT Bridal");
  expect(malay).toContain("Koleksi Nikah | HS BRIGHT Bridal");
  expect(malay).toContain("BreadcrumbList");
  expect(malay).toContain('"@type":"Service"');
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ms/bridal-rental/");
  expect(sitemap).not.toContain("/admin/");
  expect(sitemap).not.toContain("/staff/");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("sitemap.xml");
  const missing = await request.get("/this-route-does-not-exist/");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("This page couldn’t be found.");
});

test("hero, desktop collection menu, search and Malay locale", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /A Beautiful Beginning/,
  );
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Make Every Wedding/,
  );
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Designed Around/,
  );
  await page.getByRole("button", { name: "Open collections menu" }).click();
  await page
    .getByRole("link", { name: "Nikah Collection", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL("/collections/nikah/");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search by name or reference" })
    .fill("HSB-001");
  await page
    .getByRole("link", { name: /Seri Melur/ })
    .first()
    .click();
  await expect(page).toHaveURL("/gowns/seri-melur/");
  await page
    .getByRole("link", { name: "Bahasa Malaysia", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL("/ms/gowns/seri-melur/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms-MY");
  await expect(
    page.getByRole("link", { name: "Mohon Sesi Mencuba" }),
  ).toBeVisible();
});

test("desktop collections menu stays open across the header gap", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1134, height: 775 });
  await page.goto("/collections/");

  const toggle = page.getByRole("button", { name: "Open collections menu" });
  const menu = page.locator("#collections-menu");
  const nikah = menu.getByRole("link", { name: "Nikah Collection" });
  await toggle.click();

  const card = (await nikah.boundingBox())!;
  await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2, {
    steps: 25,
  });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  await nikah.focus();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(menu).toBeHidden();

  await toggle.click();
  await page.mouse.click(400, 700);
  await expect(menu).toBeHidden();

  await toggle.click();
  await nikah.click();
  await expect(page).toHaveURL("/collections/nikah/");
  await expect(menu).toBeHidden();
});

test("custom filters, wishlist, gallery zoom and keyboard controls", async ({
  page,
}) => {
  await page.goto("/gowns/");
  await expect(page.locator("select")).toHaveCount(0);
  await page.getByRole("button", { name: "Colour All" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox", { name: "Colour" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox", { name: "Colour" })).toHaveCount(0);
  await option(page, "Size", "XS");
  await expect(page.locator(".product-card")).not.toHaveCount(12);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await option(page, "Colour", "Champagne");
  await expect(page.locator(".product-card")).toHaveCount(6);
  await expect(page.locator(".product-card").first()).toContainText(
    "Champagne",
  );
  await page.getByRole("button", { name: "Clear filters" }).click();
  const gown = page.locator(".product-card").first();
  await gown.getByRole("button", { name: "Save gown" }).click();
  await gown.getByRole("link", { name: "Seri Melur", exact: true }).click();
  await page.getByRole("button", { name: /Open image Seri Melur/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog").getByText("2 / 2")).toBeVisible();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Wishlist" }).click();
  await expect(page).toHaveURL("/account/saved-gowns/");
  await expect(
    page.locator(".product-card").getByRole("heading", { name: "Seri Melur" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove gown" })).toBeVisible();
});

test("appointment validation, Friday closure, local request and admin confirmation", async ({
  page,
}) => {
  await page.goto("/book-appointment/");
  await next(page);
  await expect(page.locator(".booking-form").getByRole("alert")).toContainText(
    "Choose an option",
  );
  await option(page, "Appointment type", "Nikah Fitting");
  await next(page);
  await option(page, "Wedding event", "Nikah");
  await next(page);
  await next(page);
  await page
    .getByRole("button", { name: "Appointment date", exact: true })
    .click();
  const cal = page.locator(".calendar-grid");
  const friday = cal
    .locator("button")
    .filter({ hasText: /^\d+$/ })
    .evaluateAll((buttons) =>
      buttons
        .find(
          (b) =>
            new Date(b.getAttribute("aria-label") + " 12:00:00").getDay() === 5,
        )
        ?.getAttribute("aria-label"),
    );
  const day = await friday;
  expect(day).toBeTruthy();
  await expect(
    cal.getByRole("button", { name: day!, exact: true }),
  ).toBeDisabled();
  await cal.locator("button:enabled").first().click();
  await next(page);
  await page.getByRole("button", { name: /^Preferred time/ }).click();
  const timeSlots = page.locator(".time-slot-pop");
  await expect(timeSlots.getByRole("listbox")).toBeVisible();
  await timeSlots.getByRole("option", { name: "Morning", exact: true }).click();
  await next(page);
  await option(page, "Attendees", "2");
  await next(page);
  await option(page, "Colour", "Ivory");
  await next(page);
  await next(page);
  await expect(page.locator(".booking-form").getByRole("alert")).toContainText(
    "valid email",
  );
  await page.getByRole("textbox", { name: "Full name" }).fill("Demo Bride");
  await page.getByRole("textbox", { name: "Email" }).fill("bride@example.test");
  await page.getByRole("textbox", { name: "Phone" }).fill("+60123456789");
  await next(page);
  await expect(page.getByText("bride@example.test")).toBeVisible();
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.getByText("HSB-APT-0001")).toBeVisible();
  await page.goto("/admin/appointments/");
  await expect(page.locator(".record")).toContainText("Pending");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save", exact: true })
    .click();
  await expect(page.locator(".record")).toContainText("Confirmed");
  await page.goto("/account/appointments/");
  await expect(page.locator(".record")).toContainText("Confirmed");
  await page.goto("/admin/appointments/");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await option(page, "Status", "Rescheduled");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save", exact: true })
    .click();
  await expect(page.locator(".record")).toContainText("Rescheduled");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await option(page, "Status", "Cancelled");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save", exact: true })
    .click();
  await expect(page.locator(".record")).toContainText("Cancelled");
});

test("package, WhatsApp copy and contact form persist locally", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/bridal-packages/gold/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Gold Package",
  );
  await expect(page.getByText(/RM599|RM799/)).toHaveCount(0);
  await page
    .getByRole("button", { name: "WhatsApp Enquiry", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Message", exact: true }),
  ).toHaveValue(/Package: Gold Package/);
  await page.getByRole("button", { name: "Copy message" }).click();
  await expect(
    page.getByRole("button", { name: "Message copied" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "General enquiry", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Message", exact: true }),
  ).toHaveValue(/Package: Gold Package/);
  await page.getByRole("textbox", { name: "Full name" }).fill("Demo Enquiry");
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("enquiry@example.test");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(
    page.getByRole("heading", { name: "Enquiry saved" }),
  ).toBeVisible();
  await page.goto("/admin/enquiries/");
  await expect(page.locator(".record")).toContainText("Demo Enquiry");
  await page.getByRole("button", { name: "Mark resolved" }).click();
  await expect(page.locator(".record")).toContainText("Resolved");
});

test("admin CRUD reflects in the public catalogue and settings persist", async ({
  page,
}) => {
  await page.goto("/admin/collections/");
  await page.getByRole("button", { name: "Add record" }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("group", { name: "Name" })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("QA Collection");
  await dialog
    .getByRole("group", { name: "Name" })
    .getByRole("textbox", { name: "Bahasa Malaysia" })
    .fill("Koleksi QA");
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Record saved.")).toBeVisible();
  await page.goto("/collections/");
  await page.getByRole("link", { name: /QA Collection/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "QA Collection",
  );
  await page.goto("/admin/collections/");
  await page.getByRole("button", { name: "Edit QA Collection" }).click();
  await dialog
    .getByRole("group", { name: "Name" })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("QA Collection Updated");
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Delete QA Collection Updated" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Delete QA Collection Updated" })
    .click();
  await dialog.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Record deleted.")).toBeVisible();
  await page.goto("/admin/settings/");
  await page
    .getByRole("textbox", { name: "Address", exact: true })
    .fill("QA Sentul Point");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Address", exact: true }),
  ).toHaveValue("QA Sentul Point");
  await page.goto("/contact/");
  await expect(page.locator("main address")).toHaveText("QA Sentul Point");
  await page.goto("/admin/settings/");
  await page
    .getByRole("textbox", { name: "Address", exact: true })
    .fill(settings.address);
  await page
    .getByRole("textbox", { name: "WhatsApp number" })
    .fill("+60111111111");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.goto("/gowns/seri-melur/");
  await expect(
    page.getByRole("link", { name: "WhatsApp Enquiry", exact: true }),
  ).toHaveAttribute(
    "href",
    /^https:\/\/wa.me\/60111111111\?text=.*Seri%20Melur/,
  );
});

test("mobile navigation, responsive filters and reduced-motion layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Collections", exact: true })
    .click();
  await expect(page).toHaveURL("/collections/");
  await page.goto("/gowns/");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await option(page, "Colour", "Ivory");
  await expect(page.locator(".product-card").first()).toContainText("Ivory");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  expect(errors).toEqual([]);
});

test("admin uploads and organises gallery images, and customer profiles persist", async ({
  page,
}) => {
  await page.goto("/admin/gallery/");
  await page.getByRole("button", { name: "Add record" }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("group", { name: "Image description" })
    .getByRole("textbox", { name: "English" })
    .fill("QA Gallery Image");
  await dialog
    .locator("input[type=file]")
    .setInputFiles("public/images/nikah.webp");
  await expect(
    dialog.locator('input[placeholder="Uploaded image"]'),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Move up QA Gallery Image" }).click();
  await page.goto("/bridal-gallery/");
  await expect(
    page.getByRole("button", { name: "Open image QA Gallery Image" }),
  ).toBeVisible();
  await page.goto("/account/profile/");
  await page.getByRole("textbox", { name: "Full name" }).fill("Demo Customer");
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("customer@example.test");
  await option(page, "Country", "Singapore");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue(
    "Demo Customer",
  );
  await expect(
    page.getByRole("button", { name: "Country Singapore" }),
  ).toBeVisible();
});

test("all shipped image paths resolve and visible images load", async ({
  page,
  request,
}) => {
  const pages = [
    "/",
    "/collections/",
    "/gowns/",
    "/gowns/seri-melur/",
    "/bridal-gallery/",
    "/ms/book-appointment/",
  ];
  for (const path of pages) {
    await page.goto(path);
    const names = await page
      .locator("main img")
      .evaluateAll((items) =>
        Array.from(
          new Set(
            items.map((item) => item.getAttribute("src")).filter(Boolean),
          ),
        ),
      );
    await Promise.all(
      names.map(async (name) => {
        expect((await request.get(name!)).status(), name!).toBe(200);
      }),
    );
  }
});
