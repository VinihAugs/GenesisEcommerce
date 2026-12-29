import type { Session } from "./session"
import type { Decision } from "../orders"

// Redis serializes the read and first decision. KEEPTTL preserves the original deadline.
export const decideScript = `
local value = redis.call('GET', KEYS[1])
if not value then return false end
local row = cjson.decode(value)
if not row.decision then
  row.decision = ARGV[1]
  value = cjson.encode(row)
  redis.call('SET', KEYS[1], value, 'XX', 'KEEPTTL')
end
return value`

export const limitScript = `
local n=redis.call('INCR',KEYS[1])
if n==1 then redis.call('EXPIRE',KEYS[1],60) end
return n`

export function sharedStore(url?: string, token?: string) {
  if (url === undefined && token === undefined) return null
  if (!url || !token?.trim() || new URL(url).protocol !== "https:")
    throw Error("Incomplete Redis configuration")
  async function command(...args: (string | number)[]) {
    const res = await fetch(url!, {
      method: "POST",
      redirect: "error",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) throw Error("Store unavailable")
    const data = await res.json()
    if (data?.error || data?.result === undefined) throw Error("Invalid Redis response")
    return data.result as unknown
  }
  return {
    async allow(key: string, max: number) {
      const count = await command("EVAL", limitScript, 1, "genesis:limit:" + key)
      if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 1)
        throw Error("Invalid counter")
      return count <= max
    },
    async create(id: string, session: Session) {
      if (
        (await command(
          "SET",
          "genesis:pix:" + id,
          JSON.stringify(session),
          "NX",
          "PXAT",
          session.expires,
        )) !== "OK"
      )
        throw Error("Session unavailable")
    },
    async read(id: string, choice?: Decision): Promise<Session | null> {
      const key = "genesis:pix:" + id
      const value = choice ? await command("EVAL", decideScript, 1, key, choice) : await command("GET", key)
      if (value === null) return null
      if (typeof value !== "string") throw Error("Invalid record")
      const row = JSON.parse(value)
      if (
        !Number.isSafeInteger(row?.expires) ||
        !Number.isSafeInteger(row.total) ||
        row.total <= 0 ||
        !["pt", "en"].includes(row.locale) ||
        ![undefined, "approved", "denied"].includes(row.decision)
      )
        throw Error("Invalid record")
      return row
    },
  }
}
