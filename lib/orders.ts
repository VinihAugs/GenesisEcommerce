import type { Locale } from "./i18n/types"
import type { Line } from "./domain"

export const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
export const portableId = /^[a-f0-9-]{36}\.\d{13}\.(pt|en)\.[1-9]\d{0,13}\.[\w-]{43}$/
export type Decision = "approved" | "denied"
export type Status = "pending" | Decision | "expired"
export type Order = {
  id: string
  placed: number
  locale: Locale
  total: number
  items: { row?: string; id: string; name: Line["name"]; quantity: number }[]
}
export const historyKey = "genesis.orders.v1"
export const lastKey = "genesis.last.v1"
export const pendingKey = "genesis.checkout.v1"
export function isOrder(o: Order) {
  return (
    !!o &&
    typeof o.id === "string" &&
    (uuid.test(o.id) || portableId.test(o.id) || /^[a-f0-9-]{36}\.\d{13}\.(pt|en)\.\d{1,14}$/.test(o.id)) &&
    (o.locale === "en" || o.locale === "pt") &&
    Number.isSafeInteger(o.placed) &&
    o.placed > 0 &&
    o.placed < 8e15 &&
    Number.isSafeInteger(o.total) &&
    o.total > 0 &&
    Array.isArray(o.items) &&
    o.items.length > 0 &&
    o.items.length <= 100 &&
    new Set(o.items.map((i) => i?.id)).size === o.items.length &&
    o.items.every(
      (i) =>
        i &&
        typeof i.id === "string" &&
        /^[a-zA-Z0-9_-]{1,64}$/.test(i.id) &&
        (i.row === undefined || typeof i.row === "string") &&
        typeof i.name?.pt === "string" &&
        typeof i.name?.en === "string" &&
        Number.isSafeInteger(i.quantity) &&
        i.quantity > 0 &&
        i.quantity <= 999,
    )
  )
}
export function readOrders(raw: string | null): Order[] {
  try {
    const rows = JSON.parse(raw ?? "[]")
    return Array.isArray(rows) ? rows.filter(isOrder).slice(0, 30) : []
  } catch {
    return []
  }
}
export function record(order: Order, previous: Order[]) {
  const entry = {
    ...order,
    id: order.id.split(".")[0],
    items: order.items.map(({ id, name, quantity }) => ({ id, name, quantity })),
  }
  return previous.some((p) => p.id.split(".")[0] === entry.id) ? previous : [entry, ...previous].slice(0, 30)
}
export async function pix(id: string, decision?: Decision, code?: string, signal?: AbortSignal) {
  const response = await fetch("/api/pix?id=" + encodeURIComponent(id), {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8500)]) : AbortSignal.timeout(8500),
    ...(decision || code
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, code }),
        }
      : { cache: "no-store" }),
  })
  if (!response.ok) throw Error("Pix unavailable")
  const data = await response.json()
  if (!["pending", "approved", "denied", "expired"].includes(data?.status)) throw Error("Invalid response")
  return data as { status: Status; code?: string; total: number; locale: Locale; expires: number }
}
