import { NextRequest, NextResponse } from "next/server"
import { products } from "@/lib/catalog/mock-data"
import { totals, validProduct, type Line } from "@/lib/domain"
import { createHash } from "node:crypto"
import { portableId, type Decision } from "@/lib/orders"
import type { Locale } from "@/lib/i18n/types"

type Session = { total: number; locale: Locale; expires: number }
const decisions = new Map<string, { decision: Decision; expires: number }>()
const ttl = 600
const url = process.env.UPSTASH_REDIS_REST_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN

async function redis(...args: (string | number)[]) {
  const res = await fetch(url!, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw Error("Store unavailable")
  const data = await res.json()
  if (data.error) throw Error("Store unavailable")
  return data.result as string | null
}
function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
}
function cart(input: unknown) {
  if (!Array.isArray(input) || !input.length || input.length > products.length) return null
  const lines: Line[] = []
  for (const row of input) {
    const p = products.find((p) => p.id === row?.id)
    if (
      !p ||
      !validProduct(p) ||
      lines.some((l) => l.id === p.id) ||
      !Number.isInteger(row.quantity) ||
      row.quantity < 1 ||
      row.quantity > p.stock
    )
      return null
    lines.push({ ...p, quantity: row.quantity })
  }
  return lines
}
// This is a demo relay, not payment authentication.
function relayCode(id: string, choice: Decision) {
  return createHash("sha256")
    .update(id + ":" + choice)
    .digest("hex")
    .slice(0, 8)
    .toUpperCase()
}
function portableSession(id: string): Session | null {
  if (!portableId.test(id)) return null
  const [, deadline, locale, amount] = id.split(".")
  const expires = Number(deadline)
  if (expires > Date.now() + ttl * 1000 + 5000) return null
  return { expires, locale: locale === "pt" ? "pt" : "en", total: Number(amount) }
}
async function handle(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")
  const post = req.method === "POST"
  if (post && !req.headers.get("content-type")?.startsWith("application/json")) return reply({}, 415)
  const body = post ? await req.json().catch(() => null) : null
  if (Boolean(url) !== Boolean(token)) return reply({}, 503)
  if (post && id === null) {
    const lines = cart(body?.items)
    const locale = body?.locale
    if (!lines || (locale !== "en" && locale !== "pt")) return reply({}, 400)
    const key = crypto.randomUUID()
    const session: Session = {
      total: totals(lines, locale).finalTotal,
      locale,
      expires: Date.now() + ttl * 1000,
    }
    if (url) await redis("SET", "pix:" + key, JSON.stringify(session), "EX", ttl)
    return reply({
      id: url ? key : [key, session.expires, locale, session.total].join("."),
      total: session.total,
      placed: Date.now(),
      locale,
      items: lines.map(({ id, name, quantity }) => ({ id, name, quantity })),
    })
  }
  if (!id || (url && !/^[a-f0-9-]{36}$/.test(id))) return reply({}, 400)
  const session: Session | null = url
    ? JSON.parse((await redis("GET", "pix:" + id)) ?? "null")
    : portableSession(id)
  if (!session || session.expires <= Date.now()) return reply({ status: "expired" })
  if (post) {
    const choice =
      !url && typeof body?.code === "string"
        ? (["approved", "denied"] as const).find((d) => relayCode(id, d) === body.code)
        : body?.decision
    if (choice !== "approved" && choice !== "denied") return reply({}, 400)
    // A second device cannot reverse an existing decision.
    if (url) await redis("SET", "choice:" + id, choice, "NX", "EX", ttl)
    else if (!decisions.has(id)) {
      for (const [key, value] of decisions) if (value.expires <= Date.now()) decisions.delete(key)
      if (decisions.size >= 1000) return reply({}, 429)
      decisions.set(id, { decision: choice, expires: session.expires })
    }
  }
  const status = url ? await redis("GET", "choice:" + id) : decisions.get(id)?.decision
  return reply({
    status: status ?? "pending",
    code: !url && status ? relayCode(id, status as Decision) : undefined,
    total: session.total,
    locale: session.locale,
  })
}
async function route(req: NextRequest) {
  try {
    return await handle(req)
  } catch {
    return reply({}, 503)
  }
}
export { route as GET, route as POST }
