import { expect, test } from "@playwright/test";

test("staff Google demo sign-in opens the dashboard without an account prompt", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator(".site-header")
    .getByRole("link", { name: "Staff Login", exact: true })
    .click();
  await expect(page).toHaveURL("/staff/login/");
  await expect(
    page.getByRole("heading", { name: "Staff sign-in" }),
  ).toBeVisible();
  await expect(page.getByRole("main").locator("input")).toHaveCount(0);

  const externalRequests: string[] = [];
  const origin = new URL(page.url()).origin;
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== origin)
      externalRequests.push(request.url());
  });
  const continueLink = page.getByRole("link", {
    name: "Continue with Google",
    exact: true,
  });
  await continueLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/staff/");
  await expect(
    page.getByRole("heading", { name: "Staff dashboard" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ms/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Log masuk kakitangan", exact: true })
    .click();
  await expect(page).toHaveURL("/ms/staff/login/");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Log masuk kakitangan" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page
    .getByRole("link", { name: "Teruskan dengan Google", exact: true })
    .click();
  await expect(page).toHaveURL("/ms/staff/");
  await expect(
    page.getByRole("heading", { name: "Papan pemuka kakitangan" }),
  ).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
  expect(externalRequests).toEqual([]);
});

test("staff directory supports search, editing and deletion within the demo", async ({
  page,
}) => {
  await page.goto("/staff/");
  await expect(
    page.getByRole("heading", { name: "Staff dashboard" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Staff directory" }).click();
  await expect(
    page.getByRole("heading", { name: "Staff directory" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "New staff member" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: true }).fill("Sample Stylist");
  await dialog.getByLabel("Role", { exact: true }).fill("Senior stylist");
  await dialog.getByLabel("Team", { exact: true }).fill("Fittings");
  await dialog
    .getByLabel("Email", { exact: true })
    .fill("stylist@example.test");
  await dialog.getByRole("button", { name: "Save record" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Sample Stylist" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await page
    .getByRole("textbox", { name: "Search records" })
    .fill("stylist@example.test");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Open Sample Stylist", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Edit record" }).click();
  await dialog.getByRole("button", { name: "Status Active" }).click();
  await page.getByRole("option", { name: "Away", exact: true }).click();
  await dialog.getByRole("button", { name: "Save record" }).click();
  await expect(dialog.getByText("Away", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Delete", exact: true }).click();
  await dialog.getByRole("button", { name: "Delete record" }).click();
  await expect(
    page.getByRole("heading", { name: "No records found" }),
  ).toBeVisible();
});

test("staff appointments, search, export and preferences are interactive", async ({
  page,
}) => {
  await page.goto("/staff/");
  await page
    .getByRole("link", { name: "New appointment", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Client", { exact: true }).fill("Demo Fitting");
  await expect(
    dialog.locator('input[type="date"], input[type="time"]'),
  ).toHaveCount(0);
  await dialog.getByRole("button", { name: "Save record" }).click();
  await expect(dialog.getByRole("alert")).toContainText(
    "Choose a date and time",
  );
  await dialog.getByRole("button", { name: /^Date / }).click();
  const calendar = page.getByRole("dialog", { name: "Date", exact: true });
  await expect(
    calendar.getByRole("button", { pressed: true }),
  ).toHaveAccessibleName("2 December 2026");
  await calendar
    .getByRole("button", { name: "2 December 2026", exact: true })
    .click();
  await expect(calendar).toBeHidden();
  await expect(
    dialog.getByRole("button", { name: "Date 2 December 2026", exact: true }),
  ).toBeFocused();
  const timeTrigger = dialog.getByRole("button", { name: "Time", exact: true });
  await timeTrigger.focus();
  await page.keyboard.press("ArrowDown");
  const clock = page.getByRole("dialog", { name: "Time", exact: true });
  await expect(
    clock
      .getByRole("listbox", { name: "Hour" })
      .getByRole("option", { name: "09", exact: true }),
  ).toBeFocused();
  await clock
    .getByRole("listbox", { name: "Hour" })
    .getByRole("option", { name: "12", exact: true })
    .click();
  await clock
    .getByRole("listbox", { name: "Minute" })
    .getByRole("option", { name: "37", exact: true })
    .click();
  await clock.getByRole("button", { name: "Set time" }).click();
  await expect(
    dialog.getByRole("button", { name: "Time 12:37", exact: true }),
  ).toBeVisible();
  await dialog
    .getByLabel("Details", { exact: true })
    .fill("Final gown fitting");
  await dialog.getByRole("button", { name: "Status Pending" }).click();
  await page.getByRole("option", { name: "Confirmed", exact: true }).click();
  await dialog.getByRole("button", { name: "Save record" }).click();
  await expect(dialog.getByText("APT-024", { exact: true })).toBeVisible();
  await expect(dialog.getByText("12:37", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Week", exact: true }).click();
  await expect(page.locator(".staff-calendar")).toBeVisible();
  await expect(page.locator("tbody")).toContainText("Demo Fitting");
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(
    page.getByRole("heading", { name: "No records found" }),
  ).toBeVisible();

  await page.keyboard.press("Control+k");
  await dialog
    .getByRole("textbox", { name: "Search staff workspace" })
    .fill("APT-024");
  await dialog.getByRole("link", { name: /Demo Fitting/ }).click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Demo Fitting" }),
  ).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

  await page.getByRole("link", { name: "Reports", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe(
    "hs-bright-staff-demo-report.csv",
  );

  await page.getByRole("link", { name: "Staff profile settings" }).click();
  await page.getByLabel("Staff display name").fill("Maya Demo");
  await page.getByLabel("Compact tables").check();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.locator(".staff-shell")).toHaveAttribute(
    "data-compact",
    "true",
  );
  await expect(
    page.getByRole("link", { name: "Staff profile settings" }),
  ).toContainText("Maya Demo");
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset demo", exact: true })
    .click();
  await expect(page.getByRole("status")).toHaveText("Sample records restored.");
  await expect(page.locator(".staff-shell")).toHaveAttribute(
    "data-compact",
    "false",
  );
});

test("staff navigation and directory fit a mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/staff/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByRole("button", { name: "Open staff navigation" }).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Staff directory", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Staff directory" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByRole("link", { name: "Bahasa Malaysia" }).click();
  await expect(
    page.getByRole("heading", { name: "Direktori kakitangan" }),
  ).toBeVisible();
});

test("storefront section motion runs on scroll and respects reduced motion", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.matches(".article-card"))
        this.setAttribute("data-tested-animation", "true");
      return animate.apply(this, args);
    };
  });
  await page.goto("/");
  const article = page.locator(".article-card").first();
  await expect(article).toBeAttached();
  await article.scrollIntoViewIfNeeded();
  await expect(article).toHaveAttribute("data-tested-animation", "true");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await article.scrollIntoViewIfNeeded();
  await expect(article).toBeVisible();
  expect(await article.getAttribute("data-tested-animation")).toBeNull();
});

test("staff dates use the custom calendar with month navigation, keyboard selection and clearing on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/staff/clients/?new=1");
  const editor = page.getByRole("dialog", { name: "New client" });
  const trigger = editor.getByRole("button", {
    name: "Event date",
    exact: true,
  });
  await expect(editor.locator('input[type="date"]')).toHaveCount(0);
  await trigger.click();
  const calendar = page.getByRole("dialog", {
    name: "Event date",
    exact: true,
  });
  await calendar.getByRole("button", { name: "Next", exact: true }).click();
  await expect(calendar.getByRole("group")).toHaveAccessibleName(
    "January 2027",
  );
  await calendar
    .getByRole("button", { name: "11 January 2027", exact: true })
    .focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    calendar.getByRole("button", { name: "12 January 2027", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await editor
    .getByRole("button", { name: "Event date 12 January 2027", exact: true })
    .click();
  await calendar.getByRole("button", { name: "Clear date" }).click();
  await expect(trigger).toHaveText("Choose a date");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(calendar).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
