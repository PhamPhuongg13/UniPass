import { expect, test, type Page } from "@playwright/test";

// Hold every navigation RSC response so the test can see what the user sees while the server renders.
async function slowServer(page: Page, ms = 1500) {
  await page.route("**/*", async route => {
    const headers = route.request().headers();
    if (headers.rsc === "1" && !headers["next-router-prefetch"]) await new Promise(resolve => setTimeout(resolve, ms));
    await route.continue();
  });
}

test("clicking a page link shows the destination skeleton before the server responds", async ({ page }) => {
  await page.goto("/");
  await slowServer(page);
  await page.locator("header.topbar nav a", { hasText: "Events" }).first().click();

  // Optimistic: skeleton and active nav item appear well before the 1.5s server response.
  await expect(page.locator("body > main[aria-busy=true]")).toBeVisible({ timeout: 500 });
  await expect(page.locator("header.topbar nav a[aria-current=page]", { hasText: "Events" }).first()).toBeVisible();
  await expect(page.locator("header.topbar").first()).toBeVisible();

  await page.waitForURL("**/discover");
  await expect(page.getByRole("heading", { level: 1, name: /Find events for/ })).toBeVisible();
  await expect(page.locator("body > main[aria-busy=true]")).toHaveCount(0);
});

test("filter chips switch immediately and only the results show a skeleton", async ({ page }) => {
  await page.goto("/discover");
  await slowServer(page);
  const chip = page.locator(".chip-row a.chip").nth(1);
  await chip.click();

  await expect(chip).toHaveAttribute("aria-current", "page", { timeout: 500 });
  await expect(page.locator(".pending-region[aria-busy=true] .skeleton").first()).toBeVisible({ timeout: 500 });
  await expect(page.getByRole("heading", { level: 1, name: /Find events for/ })).toBeVisible();

  await page.waitForURL(/category=/);
  await expect(page.locator(".pending-region[aria-busy=true]")).toHaveCount(0);
  await expect(chip).toHaveAttribute("aria-current", "page");
});

test("same-page hash links and back navigation never leave a skeleton behind", async ({ page }) => {
  await page.goto("/");
  await page.locator('main a[href^="#"]').first().click();
  await expect(page.locator(".route-view[data-leaving]")).toHaveCount(0);

  await page.locator("header.topbar nav a", { hasText: "Polls" }).first().click();
  await page.waitForURL("**/polls");
  await page.goBack();
  await page.waitForURL(url => url.pathname === "/");
  await expect(page.locator(".route-view[data-leaving], .pending-region[aria-busy=true]")).toHaveCount(0);
});
