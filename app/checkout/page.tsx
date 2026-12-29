"use client"
import { useState, useEffect, useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import Link from "next/link"
import { CircleCheck, CircleX } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"
import { money } from "@/lib/domain"
import {
  portableId,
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
  const confirm = useRef<(code: string) => void>(() => {})
  const [badCode, setBadCode] = useState(false)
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
    let sequence = 0
    async function check(code?: string) {
      const attempt = ++sequence
      clearTimeout(timer)
      try {
        const result = await pix(current.id, undefined, code)
        if (stopped || attempt !== sequence) return
        setOrder(current)
        setStatus(result.status)
        warn(undefined)
        if (result.status !== "pending") {
          stopped = true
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
        if (stopped || attempt !== sequence) return
        if (code) setBadCode(true)
        else warn("retrying")
      }
      timer = setTimeout(() => check(), 2000)
    }
    confirm.current = (code) => {
      if (!stopped) void check(code)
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
            {order && portableId.test(order.id) && (
              <form
                className="space-y-2 border-t pt-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  confirm.current(String(new FormData(event.currentTarget).get("code")).trim().toUpperCase())
                }}
              >
                <label className="block text-sm">
                  {t("relay")}
                  <input
                    className="block mx-auto mt-2 text-center uppercase bg-background border rounded-lg p-2 font-mono tracking-widest"
                    name="code"
                    required
                    pattern="[A-Fa-f0-9]{8}"
                    maxLength={8}
                    size={12}
                    autoComplete="off"
                    onChange={() => setBadCode(false)}
                  />
                </label>
                <Button variant="outline">{t("confirmCode")}</Button>
                {badCode && <p role="alert">{t("wrongCode")}</p>}
              </form>
            )}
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
