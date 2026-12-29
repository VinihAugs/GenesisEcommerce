import { createHmac, timingSafeEqual, randomUUID } from "node:crypto"
import { portableId, type Decision } from "../orders"
import type { Locale } from "../i18n/types"
export const lifetime = 600_000
export type Session = { total: number; locale: Locale; expires: number; decision?: Decision }
function mac(secret: string, message: string) {
  return createHmac("sha256", secret).update(message).digest()
}
export function sign(session: Session, secret: string) {
  const payload = [randomUUID(), session.expires, session.locale, session.total].join(".")
  return payload + "." + mac(secret, "session:" + payload).toString("base64url")
}
export function verify(id: string, secret: string, now = Date.now()): Session | null {
  if (!portableId.test(id)) return null
  const [, deadline, locale, amount, tag] = id.split(".")
  const expected = mac(secret, "session:" + id.slice(0, id.lastIndexOf("."))).toString("base64url")
  if (!timingSafeEqual(Buffer.from(tag), Buffer.from(expected))) return null
  const expires = Number(deadline)
  if (expires <= now || expires > now + lifetime + 5000) return null
  return { expires, locale: locale === "pt" ? "pt" : "en", total: Number(amount) }
}
// A short-lived demo relay, never an authentication or banking credential.
export function relay(id: string, choice: Decision, secret: string) {
  return mac(secret, "relay:" + id + ":" + choice)
    .toString("hex")
    .slice(0, 8)
    .toUpperCase()
}
export function fromCode(id: string, code: string, secret: string) {
  if (!/^[A-F0-9]{8}$/.test(code)) return
  return (["approved", "denied"] as const).find((choice) =>
    timingSafeEqual(Buffer.from(code), Buffer.from(relay(id, choice, secret))),
  )
}
const decisions = new Map<string, { choice: Decision; expires: number }>()
export function localChoice(id: string, session: Session, choice?: Decision) {
  const now = Date.now()
  if (session.expires <= now) return null
  if (choice && !decisions.has(id)) {
    for (const [key, value] of decisions) if (value.expires <= now) decisions.delete(key)
    if (decisions.size >= 1000) throw Error("Busy")
    decisions.set(id, { choice, expires: session.expires })
  }
  return { ...session, decision: decisions.get(id)?.choice }
}
