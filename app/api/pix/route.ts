import { NextRequest, NextResponse } from "next/server"
import { products } from "@/lib/catalog/mock-data"
import { totals, validProduct, type Line } from "@/lib/domain"
import type { Decision } from "@/lib/orders"
import type { Locale } from "@/lib/i18n/types"

type Session = { total: number; locale: Locale; expires: number; decision?: Decision }
const sessions = new Map<string, Session>()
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
    else {
      for (const [k, s] of sessions) if (s.expires <= Date.now()) sessions.delete(k)
      if (sessions.size >= 1000) return reply({}, 429)
      sessions.set(key, session)
    }
    return reply({
      id: key,
      total: session.total,
      placed: Date.now(),
      locale,
      items: lines.map(({ id, name, quantity }) => ({ id, name, quantity })),
    })
  }
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return reply({}, 400)
  const session: Session | undefined = url
    ? JSON.parse((await redis("GET", "pix:" + id)) ?? "null")
    : sessions.get(id)
  if (!session || session.expires <= Date.now()) return reply({ status: "expired" })
  if (post) {
    const choice = body?.decision
    if (choice !== "approved" && choice !== "denied") return reply({}, 400)
    // A second device cannot reverse an existing decision.
    if (url) await redis("SET", "choice:" + id, choice, "NX", "EX", ttl)
    else session.decision ??= choice
  }
  const status = url ? await redis("GET", "choice:" + id) : session.decision
  return reply({ status: status ?? "pending", total: session.total, locale: session.locale })
}
async function route(req: NextRequest) {
  try {
    return await handle(req)
  } catch {
    return reply({}, 503)
  }
}
export { route as GET, route as POST }
