import test from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { setTimeout as wait } from "node:timers/promises"
import { sharedStore } from "../lib/pix/store"

const store = sharedStore(process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN)
test(
  "Redis REST: conditional creation, first writer, original expiry and rate window",
  { skip: !store },
  async () => {
    if (!store) return
    const id = randomUUID()
    const session = { locale: "pt", total: 1450, expires: Date.now() + 5000 } as const
    await store.create(id, session)
    await assert.rejects(store.create(id, session))
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, i) => store.read(id, i % 2 ? "denied" : "approved")),
    )
    assert.ok(results[0]?.decision)
    assert.ok(results.every((r) => r?.decision === results[0]?.decision && r?.expires === session.expires))
    assert.equal(await store.allow(id, 1), true)
    assert.equal(await store.allow(id, 1), false)
    await wait(Math.max(0, session.expires - Date.now() + 250))
    assert.equal(await store.read(id, "approved"), null)
    assert.equal(await store.read(id), null)
  },
)
