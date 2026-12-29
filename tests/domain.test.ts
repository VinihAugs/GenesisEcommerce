import test from "node:test"
import assert from "node:assert/strict"
import { add, change, money, search, totals, validProduct } from "../lib/domain"
import { products, categories } from "../lib/catalog/mock-data"
import { addToCartAction } from "../lib/actions"
import { detect } from "../lib/locale"
import { translations } from "../lib/i18n/translations"
import { existsSync } from "node:fs"
const p = { ...products[0], stock: 2, price: 105, priceBRL: 502 }
test("duplicates, stock, invalid deltas and removal", () => {
  const one = add([], p),
    two = add(one, p)
  assert.equal(one[0].quantity, 1)
  assert.deepEqual(add(two, p), [{ ...p, quantity: 2 }])
  for (const d of [NaN, Infinity, 1.5, 0, -3]) assert.deepEqual(change(one, p.id, d), one)
  assert.deepEqual(change(one, p.id, -1), [])
})
test("server only accepts catalog IDs", async () => {
  for (const id of ["bad", null, {}, 1, "x".repeat(80)]) assert.equal(await addToCartAction(id), null)
  assert.deepEqual(await addToCartAction(p.id), products[0])
  for (const price of [-1, 0, Infinity, 1.5, NaN]) assert.deepEqual(add([], { ...p, price }), [])
})
test("tax rounds once and currencies have independent lists", () => {
  const one = add([], p)
  assert.deepEqual(totals(one, "en"), { subtotal: 105, tax: 11, finalTotal: 116 })
  assert.equal(totals(add(one, p), "en").tax, 21)
  assert.equal(totals(one, "pt").finalTotal, 552)
  assert.equal(money(105, "en"), "$1.05")
  assert.match(money(502, "pt"), /^R\$\s5,02$/)
})
test("catalog integrity", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length)
  for (const product of products) assert.ok(validProduct(product))
  for (const entry of [...products, ...categories]) assert.ok(existsSync("public" + entry.image))
})
test("accent folding, category and sort without source mutation", () => {
  assert.deepEqual(
    search(products, "pt", " QUANTICO ", "Computing", "").map((x) => x.id),
    ["2"],
  )
  const list = [p, { ...p, id: "b", price: 25, priceBRL: 505 }]
  assert.equal(search(list, "en", "", "", "asc")[0].id, "b")
  assert.equal(search(list, "pt", "", "", "desc")[0].id, "b")
  assert.equal(list[0], p)
  assert.equal(search(list, "pt", "", "invalid", "").length, 0)
})
test("language preference overrides weighted detection", () => {
  assert.equal(detect("pt", "en"), "pt")
  assert.equal(detect("xx", "en;q=0.3,pt-BR;q=0.8"), "pt")
  assert.equal(detect(undefined, "ja,pt;q=0"), "en")
  for (const pair of Object.values(translations)) assert.ok(pair.en.trim() && pair.pt.trim())
})
