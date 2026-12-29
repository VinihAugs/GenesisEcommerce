"use client"
import { useState, useEffect } from "react"
import { QRCodeSVG } from "qrcode.react"
import Link from "next/link"
import { CircleCheck, CircleX } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"
import { money } from "@/lib/domain"
import {
  historyKey,
  pendingKey,
  isOrder,
  pix,
  record,
  readOrders,
  type Status,
  type Order,
} from "@/lib/orders"
import { Button } from "@/components/ui/button"
export default function Checkout() {
  const { t } = useI18n()
  const { settle } = useCart()
  const [order, setOrder] = useState<Order>()
  const [status, setStatus] = useState<Status | "loading">("loading")
  const [warning, warn] = useState<"saveError" | "retrying">()
  useEffect(() => {
    let current: Order
    try {
      current = JSON.parse(sessionStorage.getItem(pendingKey) ?? "null")
      if (!isOrder(current)) throw Error()
    } catch {
      queueMicrotask(() => setStatus("expired"))
      return
    }
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    async function check() {
      try {
        const result = await pix(current.id)
        if (stopped) return
        setOrder(current)
        setStatus(result.status)
        warn(undefined)
        if (result.status !== "pending") {
          if (result.status === "approved") {
            settle(current.items)
            try {
              localStorage.setItem(
                historyKey,
                JSON.stringify(record(current, readOrders(localStorage.getItem(historyKey)))),
              )
            } catch {
              warn("saveError")
            }
          }
          try {
            sessionStorage.removeItem(pendingKey)
          } catch {
            warn("saveError")
          }
          return
        }
      } catch {
        if (stopped) return
        warn("retrying")
      }
      timer = setTimeout(check, 2000)
    }
    void check()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [settle])
  const link = order ? window.location.origin + "/pix/" + order.id : ""
  return (
    <section className="max-w-lg mx-auto px-4 py-12 text-center">
      <div className="border rounded-2xl bg-card p-6 space-y-5">
        <p className="text-primary text-sm">{t("sim")}</p>
        {status === "approved" ? (
          <CircleCheck className="mx-auto text-primary size-12" />
        ) : status === "denied" ? (
          <CircleX className="mx-auto text-destructive size-12" />
        ) : null}
        <h1 role="status" className="text-2xl font-bold">
          {t(status)}
        </h1>
        {order && <p className="text-3xl font-bold">{money(order.total, order.locale)}</p>}
        {warning && <p role="alert">{t(warning)}</p>}
        {status === "pending" && (
          <>
            <QRCodeSVG
              value={link}
              size={224}
              marginSize={4}
              title={t("sim")}
              className="mx-auto rounded-lg max-w-full h-auto"
            />
            <p className="text-sm text-muted-foreground">{t("scan")}</p>
            {["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && (
              <p className="text-sm">{t("loopback")}</p>
            )}
            <Button asChild className="w-full">
              <a href={link} target="_blank" rel="noopener noreferrer">
                {t("openPix")}
              </a>
            </Button>
          </>
        )}
        {status === "approved" ? (
          <Button asChild>
            <Link href="/orders">{t("orders")}</Link>
          </Button>
        ) : (
          <Link href="/cart" className="block underline">
            {t("backCart")}
          </Link>
        )}
      </div>
    </section>
  )
}
