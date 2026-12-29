import type { Locale } from "./i18n/types"
import type { Line } from "./domain"

export const portableId = /^[a-f0-9-]{36}\.\d{13}\.(pt|en)\.[1-9]\d{0,13}$/
export type Decision = "approved" | "denied"
export type Status = "pending" | Decision | "expired"
export type Order = {
  id: string
  placed: number
  locale: Locale
  total: number
  items: { id: string; name: Line["name"]; quantity: number }[]
}
export const historyKey = "genesis.orders.v1"
export const pendingKey = "genesis.checkout.v1"
export function isOrder(o: Order) {
  return (
    !!o &&
    typeof o.id === "string" &&
    (/^[a-f0-9-]{36}$/.test(o.id) || portableId.test(o.id)) &&
    (o.locale === "en" || o.locale === "pt") &&
    Number.isSafeInteger(o.placed) &&
    o.placed > 0 &&
    o.placed < 8e15 &&
    Number.isSafeInteger(o.total) &&
    o.total > 0 &&
    Array.isArray(o.items) &&
    o.items.length > 0 &&
    o.items.every(
      (i) =>
        i &&
        typeof i.id === "string" &&
        typeof i.name?.pt === "string" &&
        typeof i.name?.en === "string" &&
        Number.isSafeInteger(i.quantity) &&
        i.quantity > 0,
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
  return [order, ...previous.filter((p) => p.id !== order.id)].slice(0, 30)
}
export async function pix(id: string, decision?: Decision, code?: string) {
  const response = await fetch(
    "/api/pix?id=" + encodeURIComponent(id),
    decision || code
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, code }),
        }
      : { cache: "no-store" },
  )
  if (!response.ok) throw Error("Pix unavailable")
  return (await response.json()) as { status: Status; code?: string; total: number; locale: Locale }
}
