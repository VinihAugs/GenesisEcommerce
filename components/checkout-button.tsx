"use client"
import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { QrCode } from "lucide-react"
import { Button } from "./ui/button"
import { useI18n } from "@/lib/i18n"
import { useCart } from "@/lib/cart-context"
import { pendingKey, isOrder } from "@/lib/orders"
export function CheckoutButton() {
  const { t, locale } = useI18n()
  const { items } = useCart()
  const router = useRouter()
  const [state, set] = useState<"idle" | "busy" | "error">("idle")
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])
  async function start() {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    set("busy")
    try {
      const response = await fetch("/api/pix", {
        method: "POST",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8500)]),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, items: items.map(({ id, quantity }) => ({ id, quantity })) }),
      })
      const order = await response.json()
      if (!response.ok || !isOrder(order)) throw Error()
      if (controller.signal.aborted) return
      for (const line of order.items) line.row = items.find((i) => i.id === line.id)?.row
      sessionStorage.setItem(pendingKey, JSON.stringify(order))
      router.push("/checkout")
    } catch {
      active.current = null
      if (!controller.signal.aborted) set("error")
    }
  }
  return (
    <>
      <Button size="lg" className="w-full glow-border" disabled={state === "busy"} onClick={start}>
        <QrCode />
        {state === "busy" ? t("preparing") : t("checkout")}
      </Button>
      {state === "error" && <p role="alert">{t("startError")}</p>}
    </>
  )
}
