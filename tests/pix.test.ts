import { test } from "node:test"
import assert from "node:assert/strict"
import { randomBytes, randomUUID } from "node:crypto"
import { sign, verify, localChoice, relay, fromCode, lifetime } from "../lib/pix/session"
import { jsonBody, limiter, cart } from "../lib/pix/input"
import { sharedStore } from "../lib/pix/store"
import { readOrders, record, type Order } from "../lib/orders"
import { emptyCart, reduceCart, restore, validPending } from "../lib/cart-state"
import { products } from "../lib/catalog/mock-data"

test("signed sessions bind deadline, amount and price list and expire at the boundary", () => {
  const key = randomBytes(32).toString("hex")
  const now = Date.now()
  const session = { total: 125, locale: "pt", expires: now + lifetime } as const
  const id = sign(session, key)
  assert.deepEqual(verify(id, key, session.expires - 1), session)
  assert.equal(verify(id, key, session.expires), null)
  assert.equal(verify(id, key + "x", now), null)
  for (const changed of [
    id.replace("125.", "126."),
    id.replace(".pt.", ".en."),
    id.replace(String(session.expires), String(session.expires - 1)),
  ])
    assert.equal(verify(changed, key, now), null)
  const other = sign(session, key)
  const code = relay(id, "denied", key)
  assert.equal(fromCode(id, code, key), "denied")
  assert.equal(fromCode(other, code, key), undefined)
  assert.equal(localChoice(id, session, "denied")?.decision, "denied")
  assert.equal(localChoice(id, session, "approved")?.decision, "denied")
  assert.equal(localChoice(other, session)?.decision, undefined)
})
test("JSON byte budget applies without Content-Length and a fixed window resets independently", async () => {
  const req = new Request("http://localhost", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ x: "ã".repeat(2100) }),
  })
  assert.equal(req.headers.get("content-length"), null)
  await assert.rejects(jsonBody(req), { status: 413 })
  assert.equal(cart([{ id: "1", quantity: 1, price: 1 }]), null)
  const allow = limiter()
  assert.ok(allow("a", 1, 0))
  assert.ok(!allow("a", 1, 59999))
  assert.ok(allow("b", 1, 59999))
  assert.ok(allow("a", 1, 60000))
})
test("replayed settlement survives restoration and leaves later additions intact", () => {
  const p = products[0]
  const add = { type: "add", product: p, row: "one" } as const
  const initial = reduceCart(emptyCart, add)
  const order: Order = {
    id: randomUUID(),
    placed: Date.now(),
    total: p.price + Math.round(p.price / 10),
    locale: "en",
    items: [{ id: p.id, row: "one", quantity: 1, name: p.name }],
  }
  assert.ok(validPending(order))
  assert.ok(!validPending({ ...order, total: 1 }))
  const settle = { type: "settle", order } as const
  const after = reduceCart(reduceCart(initial, add), settle)
  const restored = restore(JSON.stringify(after))
  assert.equal(restored.items[0].quantity, 1)
  assert.deepEqual(reduceCart(restored, settle), restored)
  const replaced = reduceCart(reduceCart(initial, { type: "clear" }), { ...add, row: "two" })
  assert.equal(reduceCart(replaced, settle).items[0].quantity, 1)
  assert.deepEqual(restore("broken"), emptyCart)
  assert.deepEqual(readOrders("[null,{}]"), [])
  assert.equal(record(order, record(order, [])).length, 1)
})
test("partial Redis config, failed transport and invalid responses never select local storage", async (t) => {
  assert.equal(sharedStore(), null)
  assert.throws(() => sharedStore("https://store.invalid"))
  assert.throws(() => sharedStore(undefined, "test"))
  assert.throws(() => sharedStore("http://store.invalid", "test"))
  const store = sharedStore("https://store.invalid", "test")!
  const request = t.mock.method(globalThis, "fetch", async () => new Response("", { status: 503 }))
  await assert.rejects(store.read("id"))
  request.mock.mockImplementation(async () => Response.json({ error: "busy" }))
  await assert.rejects(store.allow("client", 3))
  request.mock.mockImplementation(async () => Response.json({ result: "{}" }))
  await assert.rejects(store.read("id", "approved"))
  request.mock.mockImplementation(async () => {
    throw new Error("offline")
  })
  await assert.rejects(store.create("id", { total: 1, locale: "pt", expires: Date.now() + 1000 }))
})
