import { products } from "./catalog/mock-data"
import { totals, add, change, type Line } from "./domain"
import type { Product } from "./catalog/types"
import { isOrder, type Order } from "./orders"

export type CartLine = Line & { row: string }
type CartState = { items: CartLine[]; settled: string[] }
export const emptyCart: CartState = { items: [], settled: [] }
export function restore(raw: string | null): CartState {
  try {
    const saved = JSON.parse(raw ?? "null")
    if (!Array.isArray(saved?.items) || saved.items.length > products.length) return emptyCart
    const items: CartLine[] = []
    for (const line of saved.items) {
      const product = products.find((p) => p.id === line?.id)
      if (
        !product ||
        typeof line.row !== "string" ||
        !line.row ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > product.stock ||
        items.some((i) => i.id === line.id)
      )
        return emptyCart
      items.push({ ...product, row: line.row, quantity: line.quantity })
    }
    return {
      items,
      settled: Array.isArray(saved.settled)
        ? saved.settled.filter((id: unknown) => typeof id === "string").slice(-30)
        : [],
    }
  } catch {
    return emptyCart
  }
}
export function validPending(order: Order) {
  if (!isOrder(order)) return false
  const { items } = restore(JSON.stringify({ items: order.items }))
  return (
    items.length === order.items.length &&
    totals(items, order.locale).finalTotal === order.total &&
    items.every(
      (line, i) => line.name.en === order.items[i].name.en && line.name.pt === order.items[i].name.pt,
    )
  )
}
export type CartAction =
  | { type: "add"; product: Product; row: string }
  | { type: "change"; id: string; delta: number }
  | { type: "remove"; id: string }
  | { type: "clear" }
  | { type: "settle"; order: Order }
export function reduceCart(state: CartState, action: CartAction): CartState {
  const { items } = state
  switch (action.type) {
    case "clear":
      return { ...state, items: [] }
    case "remove":
      return { ...state, items: items.filter((l) => l.id !== action.id) }
    case "add":
      return { ...state, items: add(items, { ...action.product, row: action.row }) }
    case "change":
      return { ...state, items: change(items, action.id, action.delta) }
    case "settle": {
      const { order } = action
      if (state.settled.includes(order.id)) return state
      return {
        settled: [...state.settled, order.id].slice(-30),
        items: items
          .map((line) => {
            const bought = order.items.find((i) => i.id === line.id && i.row === line.row)
            return bought ? { ...line, quantity: line.quantity - bought.quantity } : line
          })
          .filter((l) => l.quantity > 0),
      }
    }
  }
}
