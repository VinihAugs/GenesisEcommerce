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
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "pt-BR" })
  await page.goto("/products/1")
  await page.locator("main form button").first().click()
  await expect(page.getByRole("status")).toContainText("Cart updated")
  await page.locator('header a[href="/cart"]').click()
  await page.getByRole("button", { name: /Increase/ }).click()
  for (const approve of [false, true]) {
    await page.getByRole("button", { name: /Checkout/ }).click()
    const url = await scan(page)
    await phone.goto(url)
    await phone.getByRole("button", { name: approve ? "Aprovar pagamento" : "Negar pagamento" }).click()
    await expect(phone.locator("main h1")).toContainText(approve ? "Compra concluída" : "Compra inválida")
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
  await page.locator('header a[href="/cart"]').click()
  await expect(page.locator("main h1")).toContainText(/empty/i)
  await phone.close()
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
    route.request().method() === "GET" ? route.fulfill({ json: { status: "pending" } }) : route.continue(),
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
