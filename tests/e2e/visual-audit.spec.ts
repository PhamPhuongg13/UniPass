import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const routes = [
  "/", "/discover", "/my-events", "/tickets/1", "/verify-student", "/profile", "/my-passport",
  "/polls", "/polls/new", "/giveaways", "/giveaways/new", "/scholarships", "/discounts", "/ecosystem",
  "/developers", "/connect", "/organizer", "/organizer/events/new", "/organizer/events/demo", "/organizer/events/demo/check-in",
];

// Detail pages depend on seeded data, so take the first item each list page links to (if any).
const detailSources = [["/discover", "/events/"], ["/polls", "/polls/"], ["/giveaways", "/giveaways/"], ["/scholarships", "/scholarships/"], ["/discounts", "/discounts/"], ["/ecosystem", "/ecosystem/"]] as const;
const widths = [195, 260, 312, 320, 360, 375, 390, 414, 768, 1024, 1280, 1440];

async function expectFitsEveryWidth(page: Page, route: string) {
  const response = await page.goto(route, { waitUntil: "domcontentloaded", timeout: 90_000 });
  expect(response?.status(), route).toBe(200);
  await expect(page.locator("body")).toBeVisible();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => ({
      hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      elements: [...document.querySelectorAll("body *")].filter(element => { const rect = element.getBoundingClientRect(); return rect.right > document.documentElement.clientWidth + 2 && getComputedStyle(element).position !== "absolute"; }).slice(0, 8).map(element => ({ tag: element.tagName, className: String((element as HTMLElement).className), right: Math.round(element.getBoundingClientRect().right) })),
    }));
    expect(overflow.hasOverflow, `horizontal overflow on ${route} at ${width}px: ${JSON.stringify(overflow.elements)}`).toBe(false);
  }
}

test("public and organizer routes render and fit viewport widths", async ({ page }) => {
  for (const route of routes) await expectFitsEveryWidth(page, route);
});

test("detail pages linked from list pages fit viewport widths", async ({ page }) => {
  for (const [list, prefix] of detailSources) {
    await page.goto(list, { waitUntil: "domcontentloaded", timeout: 90_000 });
    const hrefs = await page.locator(`main a[href^="${prefix}"]`).evaluateAll(links => links.map(link => link.getAttribute("href") ?? ""));
    const detail = hrefs.find(href => !/\/(new|manage|redeem)$/.test(href));
    if (detail) await expectFitsEveryWidth(page, detail);
  }
});

test("ticket detail does not request wallet access before explicit action", async ({ page }) => {
  const requested: string[] = [];
  await page.addInitScript(() => {
    const calls: string[] = [];
    Object.defineProperty(window, "__walletCalls", { value: calls });
    Object.defineProperty(window, "ethereum", { value: { request: async ({ method }: { method: string }) => { calls.push(method); return []; }, on() {}, removeListener() {} } });
  });
  await page.goto("/tickets/1");
  await expect(page.getByRole("button", { name: "Verify ownership" })).toBeVisible();
  await expect(page.getByRole("button", { name: /check-in code/i })).toHaveCount(0);
  await expect(page.getByText("Connect and sign in to view the ticket.")).toBeVisible();
  requested.push(...await page.evaluate(() => (window as unknown as { __walletCalls: string[] }).__walletCalls));
  // Privy probes an injected wallet with the silent eth_accounts; only prompting methods count as a request.
  const prompting = ["eth_requestAccounts", "wallet_requestPermissions", "personal_sign", "eth_sign", "eth_signTypedData_v4", "eth_sendTransaction"];
  expect(requested.filter((method) => prompting.includes(method))).toEqual([]);
});

test("student verification page keeps verification unavailable without a wallet session", async ({ page }) => {
  await page.goto("/verify-student");
  await expect(page.getByRole("heading", { level: 1, name: /Get your UniPass/ })).toBeVisible();
  // With Privy configured the stepper waits on sign-in; without it the page says sign-in is unavailable.
  await expect(page.getByRole("heading", { level: 2, name: "Sign in to UniPass" }).or(page.getByText(/isn't configured on this deployment/))).toBeVisible();
  for (const name of ["Send code", "Link email", "Confirm school email", "Generate proof and verify on Avalanche"]) {
    await expect(page.getByRole("button", { name })).toHaveCount(0);
  }
});

test("capture key routes at desktop and mobile sizes and browser zoom levels", async ({ page }) => {
  const output = path.join(process.cwd(), "docs/audit/screenshots");
  const qaOutput = path.join(process.cwd(), "docs/qa/screenshots");
  await mkdir(output, { recursive: true });
  await mkdir(qaOutput, { recursive: true });
  for (const route of routes) {
    const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    // The preceding route test checks twelve widths, including the requested
    // phone breakpoints. Keep saved
    // browser captures to desktop/mobile representatives so this suite does
    // not retain 55 full-page Chromium bitmaps in one worker.
    const captures: readonly (readonly [number, number])[] = [[1440, 100], [390, 100]];
    for (const [width, zoom] of captures) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 90_000 });
      await expect(page.locator("body")).toBeVisible();
      await page.screenshot({ path: path.join(output, `${name}-${width}px-${zoom}pct.png`), fullPage: false });
      if (route === "/my-events" && width === 1440) {
        await page.screenshot({ path: path.join(qaOutput, "my-tickets-after-1440.png"), fullPage: false });
      }
    }
  }
});
