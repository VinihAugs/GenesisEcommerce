import { test, expect, type Page } from "@playwright/test"

async function inspect(page: Page, screen: string) {
  await page.evaluate(() => document.fonts.ready.then(() => true))
  for (const width of [320, 390, 768, 1024, 1920, 1440]) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 960 })
    expect
      .soft(await page.evaluate(() => document.documentElement.scrollWidth), screen + " at " + width)
      .toBeLessThanOrEqual(width)
    if (process.env.CAPTURE && (width === 390 || width === 1440)) {
      await page.evaluate(async () =>
        Promise.all(
          Array.from(document.images, (img) => {
            img.loading = "eager"
            return img.decode().catch(() => null)
          }),
        ),
      )
      await page.screenshot({
        path: "docs/redesign/" + screen + (width === 390 ? "-mobile" : "-desktop") + ".png",
        fullPage: true,
        animations: "disabled",
      })
    }
  }
}
test("shared filters, list layout and saved products", async ({ page }) => {
  await page.goto("/products")
  await page.locator('input[value="neural-tech"]').check()
  await page.getByRole("searchbox").fill("Neural")
  await page.locator('select[name="sort"]').selectOption("desc")

  await expect(page).toHaveURL(/category=neural-tech.*sort=desc/)
  await page.reload()
  await expect(page.locator("main h3")).toHaveCount(1)
  await expect(page.getByRole("searchbox")).toHaveValue("Neural")
  await page.locator(".view-choice button").last().click()
  await expect(page.locator(".product-grid")).toHaveClass(/list/)
  await page.getByRole("button", { name: /Favorite Neural/ }).click()
  await page.locator('header a[href="/favorites"]').click()
  await expect(page.locator("main h3")).toHaveCount(1)
  await page.getByRole("button", { name: /Favorite Neural/ }).click()
  await expect(page.locator("main h3")).toHaveCount(0)
})
test("responsive shopping journey, zoom, quantity and simulated receipt", async ({ page, context }) => {
  test.setTimeout(120000)
  await page.goto("/")
  await expect(page.locator(".product").first()).toBeVisible()
  await inspect(page, "home")
  await page.goto("/products")
  await expect(page.locator("main h3")).toHaveCount(8)
  await inspect(page, "catalog")
  await page.goto("/products/1")
  await page.locator(".gallery").press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await page.locator(".purchase select").selectOption("2")
  await inspect(page, "detail")
  await page.locator(".purchase form button").click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await expect(page.getByText("$4,998.00").first()).toBeVisible()
  await inspect(page, "cart")
  await page.getByRole("button", { name: /Checkout/ }).click()
  await expect(page.locator(".countdown")).toContainText(/\d+:\d\d/)
  await inspect(page, "pix")
  const phone = await context.newPage()
  await phone.goto((await page.locator('main a[target="_blank"]').getAttribute("href"))!)
  await phone.getByRole("button", { name: /Approve/i }).click()
  await expect(page.locator('.payment-links a[href="/orders"]')).toBeVisible({ timeout: 15000 })
  await inspect(page, "confirmation")
  await page.locator('.payment-links a[href="/orders"]').click()
  await expect(page.locator("article")).toHaveCount(1)
  await inspect(page, "history")
  await page.goto("/dev-mode")
  await expect(page.locator(".dev-flow")).toBeVisible()
  await inspect(page, "dev")
})
