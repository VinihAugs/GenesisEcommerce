import AxeBuilder from "@axe-core/playwright"
import { test, expect, type Page } from "@playwright/test"
import jsQR from "jsqr"

async function scan(page: Page) {
  const pixels = await page
    .locator("main svg[title], main svg:has(title)")
    .first()
    .evaluate(async (svg) => {
      const image = new Image()
      image.src =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await image.decode()
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 320
      const context = canvas.getContext("2d")!
      context.drawImage(image, 0, 0, 320, 320)
      return Array.from(context.getImageData(0, 0, 320, 320).data)
    })
  const result = jsQR(new Uint8ClampedArray(pixels), 320, 320)
  if (!result) throw Error("Unreadable code")
  await expect(page.getByRole("link", { name: "Open on this device" })).toHaveAttribute("href", result.data)
  return result.data
}

test("Pix QR links two browsers, rejects reversal and saves only approved orders", async ({
  page,
  browser,
}) => {
  await page.setViewportSize({ width: 1440, height: 1024 })
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "pt-BR" })
  const phone = await mobile.newPage()
  await page.goto("/products/1")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Increase/ }).click()
  for (const approve of [false, true]) {
    if (approve) await capture(page, "cart-checkout")
    await page.getByRole("button", { name: /Checkout/ }).click()
    const url = await scan(page)
    if (approve) await capture(page, "pix-qr")
    await phone.goto(url)
    await expect(phone.getByRole("button", { name: "Aprovar pagamento" })).toBeVisible()
    if (approve) await capture(phone, "pix-mobile")
    await phone.getByRole("button", { name: approve ? "Aprovar pagamento" : "Negar pagamento" }).click()
    await expect(phone.locator("main h1")).toContainText(approve ? "Compra concluída" : "Compra inválida")
    if (approve) await capture(phone, "pix-approved")
    const id = url.split("/").pop()
    const response = await page.request.post("/api/pix?id=" + id, {
      data: { decision: approve ? "denied" : "approved" },
    })
    expect((await response.json()).status).toBe(approve ? "approved" : "denied")
    await expect(page.locator("main h1")).toContainText(approve ? "Purchase completed" : "Invalid purchase", {
      timeout: 10000,
    })
    if (!approve) {
      expect(await page.evaluate(() => localStorage.getItem("genesis.orders.v1"))).toBeNull()
      await page.getByText("Back to cart").click()
      await expect(page.getByText("$4,998.00").first()).toBeVisible()
    }
  }
  await page.locator('main a[href="/orders"]').click()
  await expect(page.locator("article")).toHaveCount(1)
  await page.reload()
  await expect(page.locator("article")).toContainText("2 × Neural Interface Headset")
  await expect(page.locator("article")).toContainText("Estimated delivery")
  await capture(page, "orders")
  await page.locator('header a[href="/cart"]').click()
  await expect(page.locator("main h1")).toContainText(/empty/i)
  await mobile.close()
})
test("Pix rejects invalid quantities and duplicate lines", async ({ request }) => {
  for (const items of [
    [],
    [{ id: "1", quantity: -1 }],
    [
      { id: "1", quantity: 1 },
      { id: "1", quantity: 1 },
    ],
    [{ id: "404", quantity: 1 }],
  ]) {
    expect((await request.post("/api/pix", { data: { locale: "pt", items } })).status()).toBe(400)
  }
})

test("an isolated checkout can relay the phone decision before the deadline", async ({ page, browser }) => {
  await page.goto("/products/1")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Checkout/ }).click()
  const url = await scan(page)
  const id = url.split("/").pop()!
  test.skip(!id.includes("."), "Shared Redis handles decisions directly")
  const [key, deadline, locale, total] = id.split(".")
  expect(Number(deadline) - Date.now()).toBeGreaterThan(540000)
  const old = [key, Date.now() - 1000, locale, total].join(".")
  expect((await (await page.request.get("/api/pix?id=" + old)).json()).status).toBe("expired")
  await page.route("**/api/pix?*", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ json: { status: "pending", locale, total: Number(total) } })
      : route.continue(),
  )
  const phone = await browser.newPage({ locale: "en-US" })
  await phone.goto(url)
  await phone.getByRole("button", { name: "Approve payment" }).click()
  const code = await phone.locator("main strong").innerText()
  await page.locator('input[name="code"]').fill(code)
  await page.getByRole("button", { name: "Confirm code" }).click()
  await expect(page.locator("main h1")).toContainText("Purchase completed")
  await phone.close()
})

async function capture(page: Page, name: string) {
  if (process.env.PIX_CAPTURE)
    await page.screenshot({ path: "docs/" + name + ".png", fullPage: name === "pix-qr" })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze()
  expect(results.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([])
}
test("restores a pending tab, recovers after failure and settles the initial quantity once", async ({
  page,
}) => {
  await page.goto("/products/1")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Checkout/ }).click()
  const url = await scan(page)
  await page.reload()
  await expect(page.locator('main a[target="_blank"]')).toHaveAttribute("href", url)
  await page.getByText("Back to cart").click()
  await page.getByRole("button", { name: /Increase/ }).click()
  await page.route("**/api/pix?*", (route) => route.fulfill({ status: 503, json: {} }), { times: 1 })
  await page.getByText("Resume checkout").click()
  await expect(page.getByText("Reconnecting…")).toBeVisible()
  const id = url.split("/").pop()
  await page.request.post("/api/pix?id=" + id, { data: { decision: "approved" } })
  await expect(page.locator("main h1")).toContainText("Purchase completed", { timeout: 12000 })
  await page.reload()
  await expect(page.locator("main h1")).toContainText("Purchase completed")
  await page.locator('header a[href="/cart"]').click()
  await expect(page.getByText("$2,499.00").first()).toBeVisible()
  await page.goto("/orders")
  await expect(page.locator("article")).toHaveCount(1)
})
test("a closed checkout tab leaves no pending order in a new tab", async ({ page, context }) => {
  await page.goto("/products/1")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Checkout/ }).click()
  const url = await scan(page)
  await page.close()
  const fresh = await context.newPage()
  await fresh.goto(url)
  await fresh.getByText("Approve payment").click()
  await expect(fresh.locator("main h1")).toContainText("Purchase completed")
  await fresh.goto("/checkout")
  await expect(fresh.locator("main h1")).toContainText("expired")
  await fresh.goto("/orders")
  await expect(fresh.getByRole("status")).toContainText("No orders")
})
test("API enforces media type, size, session isolation and a single decision", async ({ request }) => {
  const start = { locale: "pt", items: [{ id: "1", quantity: 1 }] }
  expect((await request.post("/api/pix", { data: "{}" })).status()).toBe(415)
  expect((await request.post("/api/pix", { data: { ...start, pad: "a".repeat(4500) } })).status()).toBe(413)
  expect((await request.post("/api/pix", { data: { ...start, price: 1 } })).status()).toBe(400)
  const first = await (await request.post("/api/pix", { data: start })).json()
  const other = await (await request.post("/api/pix", { data: start })).json()
  const endpoint = "/api/pix?id=" + first.id
  expect((await request.post(endpoint, { data: { decision: "denied", code: "12345678" } })).status()).toBe(
    400,
  )
  const choices = await Promise.all(
    ["approved", "denied", "approved"].map(async (decision) =>
      (await request.post(endpoint, { data: { decision } })).json(),
    ),
  )
  expect(["approved", "denied"]).toContain(choices[0].status)
  expect(new Set(choices.map((c) => c.status)).size).toBe(1)
  expect((await (await request.get("/api/pix?id=" + other.id)).json()).status).toBe("pending")
})
