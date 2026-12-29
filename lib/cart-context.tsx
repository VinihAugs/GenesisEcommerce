"use client"
import { createContext, useContext, useCallback, useEffect, useReducer, type ReactNode } from "react"
import { emptyCart, reduceCart, restore, type CartAction, type CartLine } from "./cart-state"
import type { Product } from "./catalog/types"
import type { Order } from "./orders"

const key = "genesis.cart.v1"
const Cart = createContext<{
  items: CartLine[]
  ready: boolean
  settle: (order: Order) => void
  updateQuantity: (id: string, delta: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
} | null>(null)
const Add = createContext<((entry: Product) => void) | null>(null)
type State = typeof emptyCart & { ready: boolean }
function reducer(state: State, action: CartAction | { type: "restore"; raw: string | null }): State {
  if (action.type === "restore") return state.ready ? state : { ...restore(action.raw), ready: true }
  return { ...reduceCart(state, action), ready: true }
}
export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ...emptyCart, ready: false })
  useEffect(() => {
    let raw = null
    try {
      raw = sessionStorage.getItem(key)
    } catch {
      /* Storage may be disabled. */
    }
    dispatch({ type: "restore", raw })
  }, [])
  useEffect(() => {
    if (!state.ready) return
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          items: state.items.map(({ id, row, quantity }) => ({ id, row, quantity })),
          settled: state.settled,
        }),
      )
    } catch {
      /* Keep the in-memory cart. */
    }
  }, [state])
  const settle = useCallback((order: Order) => dispatch({ type: "settle", order }), [])
  const addItem = useCallback(
    (product: Product) =>
      dispatch({
        type: "add",
        product,
        row: crypto.randomUUID?.() ?? String(performance.timeOrigin + performance.now()),
      }),
    [],
  )
  return (
    <Add.Provider value={addItem}>
      <Cart.Provider
        value={{
          items: state.items,
          ready: state.ready,
          settle,
          updateQuantity: (id, delta) => dispatch({ type: "change", id, delta }),
          removeItem: (id) => dispatch({ type: "remove", id }),
          clearCart: () => dispatch({ type: "clear" }),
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
