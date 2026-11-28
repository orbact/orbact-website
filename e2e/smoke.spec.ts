import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Every public route. Content falls back to the seed when Sanity isn't configured (CI), so these always exist.
const routes = ["/", "/services", "/works", "/works/vision-inspection-cell", "/about", "/contact", "/privacy", "/terms", "/newsletter"];

// The Vercel Analytics script only exists on Vercel deployments; locally and in CI it 404s by design.
const expected = (text: string) => /_vercel\/insights|status of 404 \(Not Found\)/.test(text);

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && !expected(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

test.describe("routes", () => {
  for (const path of routes) {
    test(`${path} renders with security headers and no console errors`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();

      const h = res!.headers();
      const csp = h["content-security-policy"] ?? "";
      const scriptSrc = /script-src ([^;]*)/.exec(csp)?.[1] ?? "";
      expect(scriptSrc).toMatch(/'nonce-[A-Za-z0-9+/=_-]+'/);
      expect(scriptSrc).toContain("'strict-dynamic'");
      expect(scriptSrc).not.toMatch(/'unsafe-(inline|eval)'/);
      for (const directive of ["object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'"]) expect(csp).toContain(directive);
      expect(h["strict-transport-security"]).toContain("max-age=63072000");
      expect(h["x-content-type-options"]).toBe("nosniff");
      expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(h["cross-origin-opener-policy"]).toBe("same-origin");
      expect(h["permissions-policy"]).toBeTruthy();
      expect(h["access-control-allow-origin"]).toBeUndefined();

      expect(errors).toEqual([]);
    });
  }

  test("unknown route is a 404 page", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1").first()).toBeVisible();
  });

  test("the assistant opens from the launcher and closes on Escape", async ({ page }) => {
    await page.goto("/");
    const launcher = page.getByRole("button", { name: "Ask Orbact" });
    await launcher.click();
    const panel = page.getByRole("dialog", { name: "Orbact assistant" });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("log")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(launcher).toBeFocused();
  });
});

test.describe("accessibility @a11y", () => {
  // Reduced motion shows all content at once, so axe never sees a reveal mid-fade.
  test.use({ reducedMotion: "reduce" });

  for (const path of routes) {
    test(`${path} has no serious or critical axe violations @a11y`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const serious = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(" | ")}`);
      expect(serious, serious.join("\n")).toEqual([]);
    });
  }
});
