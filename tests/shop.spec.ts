import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
test("catalog, product, favorites and cart", async ({ page }) => {
  await page.goto("/products?category=neural-tech")
  await expect(page.locator("main h3")).toHaveCount(1)
  await page.getByRole("button", { name: /Favorite Neural/ }).click()
  await page.locator("main h3").first().click()
  await expect(page.locator("main h1")).toContainText("Neural")
  await expect(page.getByRole("button", { name: /Favorite Neural/ })).toHaveAttribute("aria-pressed", "true")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Increase/ }).click()
  await expect(page.getByText("$4,998.00").first()).toBeVisible()
  await page.getByRole("button", { name: /Remove Neural/ }).click()
  await expect(page.locator("main h1")).toContainText(/empty/i)
})
test("mobile navigation, language, theme and empty search", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.locator('header a[href="/products"]:visible').click()
  await expect(page.getByRole("searchbox")).toHaveAccessibleName("Search products")
  await page.getByRole("button", { name: /Português/ }).click()
  await page.getByRole("button", { name: "Alternar tema" }).click()
  await expect(page.locator("html")).toHaveClass(/light/)
  await expect(page.getByRole("searchbox")).toHaveAccessibleName("Buscar produtos")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR")
  await expect(page.locator("html")).toHaveClass(/light/)
  await expect(page.getByRole("searchbox")).toHaveAccessibleName("Buscar produtos")
  await page.getByRole("searchbox").fill("zzzxyz")
  await page.getByRole("searchbox").press("Enter")
  await expect(page.getByText("Nenhum produto encontrado")).toBeVisible()
  expect((await page.goto("/products/missing"))?.status()).toBe(404)
})
for (const mobile of [false, true])
  test("home " + (mobile ? "mobile" : "desktop"), async ({ page }) => {
    await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 })
    await page.goto("/")
    await page.waitForLoadState("networkidle")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    )
    if (process.env.CAPTURE) {
      await page.screenshot({ path: "docs/" + (mobile ? "mobile" : "desktop") + ".png" })
      console.log(
        await page.evaluate(() => ({
          fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
          js: performance
            .getEntriesByType("resource")
            .map((x) => x as PerformanceResourceTiming)
            .filter((x) => x.name.includes(".js"))
            .reduce((a, x) => a + x.encodedBodySize, 0),
          ua: navigator.userAgent,
        })),
      )
    }
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze()
    expect(result.violations.map((v) => [v.id, v.nodes[0].failureSummary, v.nodes[0].target])).toEqual([])
  })

test("blocked storage keeps theme usable and favorites reset on reload", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Blocked", "SecurityError")
    }
  })
  await page.goto("/products/1")
  await page.getByRole("button", { name: "Switch theme" }).click()
  await expect(page.locator("html")).toHaveClass(/light/)
  const favorite = page.getByRole("button", { name: /Favorite Neural/ })
  await favorite.click()
  await expect(favorite).toHaveAttribute("aria-pressed", "true")
  await page.reload()
  await expect(favorite).toHaveAttribute("aria-pressed", "false")
})
test("Dev Mode explanations can be expanded by keyboard", async ({ page }) => {
  await page.goto("/dev-mode")
  await page.getByRole("button", { name: "State", exact: true }).click()
  const disclosure = page.locator("button[aria-expanded]").first()
  await disclosure.press("Enter")
  await expect(disclosure).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByText(/Context merges/)).toBeVisible()
})
