"use client"
import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { add, change, type Line } from "./domain"
import type { Product } from "./catalog/types"
const Cart = createContext<{
  settle: (bought: { id: string; quantity: number }[]) => void
  items: Line[]
  updateQuantity: (id: string, delta: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
} | null>(null)
const Add = createContext<((entry: Product) => void) | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<Line[]>([])
  const settle = useCallback(
    (bought: { id: string; quantity: number }[]) =>
      set((prev) =>
        prev
          .map((p) => ({ ...p, quantity: p.quantity - (bought.find((i) => i.id === p.id)?.quantity ?? 0) }))
          .filter((p) => p.quantity > 0),
      ),
    [],
  )
  const addItem = useCallback((p: Product) => set((prev) => add(prev, p)), [])
  return (
    <Add.Provider value={addItem}>
      <Cart.Provider
        value={{
          items,
          settle,
          updateQuantity: (id, d) => set((prev) => change(prev, id, d)),
          removeItem: (id) => set((prev) => prev.filter((p) => p.id !== id)),
          clearCart: () => set([]),
        }}
      >
        {children}
      </Cart.Provider>
    </Add.Provider>
  )
}
export function useCart() {
  const value = useContext(Cart)
  if (!value) throw Error("Missing CartProvider")
  return value
}
export function useAddItem() {
  const value = useContext(Add)
  if (!value) throw Error("Missing CartProvider")
  return value
}
