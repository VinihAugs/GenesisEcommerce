import { NextResponse } from "next/server"
import { createHash, randomUUID } from "node:crypto"
import { isIP } from "node:net"
import { totals } from "@/lib/domain"
import { uuid, type Decision } from "@/lib/orders"
import { lifetime, sign, verify, relay, fromCode, localChoice } from "@/lib/pix/session"
import { cart, InputError, jsonBody, limiter } from "@/lib/pix/input"
import { sharedStore } from "@/lib/pix/store"

declare const GENESIS_PIX_BUILD_KEY: string
const allow = limiter()
function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) },
  })
}
async function handle(req: Request) {
  const post = req.method === "POST"
  const params = new URL(req.url).searchParams
  const id = params.get("id")
  const ip = process.env.VERCEL === "1" ? req.headers.get("x-real-ip") : null
  const client = ip && isIP(ip) ? createHash("sha256").update(ip).digest("hex") : "local"
  const key = (post ? "write:" : "read:") + client
  const budget = post ? 40 : 180
  if (!allow(key, budget)) return reply({}, 429)
  if (params.size > 1 || (params.size && (!id || id.length > 128)) || (!post && !id)) return reply({}, 400)
  if (post && req.headers.get("sec-fetch-site") === "cross-site") return reply({}, 403)
  const body = post ? await jsonBody(req) : {}
  const redis = sharedStore(process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN)
  const secret = process.env.PIX_SESSION_SECRET ?? GENESIS_PIX_BUILD_KEY
  if (!redis && secret.trim().length < 32) return reply({}, 503)
  if (redis && post && !(await redis.allow(key, budget))) return reply({}, 429)
  if (id === null) {
    const lines = cart(body.items)
    const locale = body.locale
    if (!lines || Object.keys(body).length !== 2 || (locale !== "en" && locale !== "pt"))
      return reply({}, 400)
    const placed = Date.now()
    const session = { total: totals(lines, locale).finalTotal, locale, expires: placed + lifetime } as const
    const sessionId = redis ? randomUUID() : sign(session, secret)
    if (redis) await redis.create(sessionId, session)
    return reply({
      id: sessionId,
      total: session.total,
      placed,
      locale,
      items: lines.map(({ id, name, quantity }) => ({ id, name, quantity })),
    })
  }
  let choice: Decision | undefined
  if (post) {
    if (Object.keys(body).length !== 1) return reply({}, 400)
    if (body.decision === "approved" || body.decision === "denied") choice = body.decision
    else if (!redis && typeof body.code === "string") choice = fromCode(id, body.code, secret)
    if (!choice) return reply({}, 400)
  }
  const portable = redis ? null : verify(id, secret)
  const session =
    redis && uuid.test(id)
      ? await redis.read(id, choice)
      : portable
        ? localChoice(id, portable, choice)
        : null
  if (!session || session.expires <= Date.now()) return reply({ status: "expired" })
  const { decision, total, locale, expires } = session
  return reply({
    status: decision ?? "pending",
    total,
    locale,
    expires,
    code: !redis && decision ? relay(id, decision, secret) : undefined,
  })
}
async function route(req: Request) {
  try {
    return await handle(req)
  } catch (e) {
    return reply({}, e instanceof InputError ? e.status : 503)
  }
}
export { route as GET, route as POST }
