"use client"
import { useState, useEffect, useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import Link from "next/link"
import { CircleCheck, CircleX } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"
import { validPending } from "@/lib/cart-state"
import { money } from "@/lib/domain"
import {
  portableId,
  historyKey,
  pendingKey,
  lastKey,
  isOrder,
  pix,
  record,
  readOrders,
  type Status,
  type Order,
} from "@/lib/orders"
import { Button } from "@/components/ui/button"
export default function Checkout() {
  const { t, locale } = useI18n()
  const { settle, ready } = useCart()
  const [order, setOrder] = useState<Order>()
  const [status, setStatus] = useState<Status | "loading">("loading")
  const [warning, warn] = useState<"saveError" | "retrying">()
  const confirm = useRef<(code: string) => void>(() => {})
  const [badCode, setBadCode] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!ready) return
    let stopped = false
    let active: AbortController | undefined
    let timer: ReturnType<typeof setTimeout>
    let failures = 0
    let current: Order
    async function check(code?: string) {
      if (stopped) return
      clearTimeout(timer)
      active?.abort()
      const request = new AbortController()
      active = request
      try {
        const result = await pix(current.id, undefined, code, request.signal)
        if (stopped || request.signal.aborted) return
        if (
          result.status !== "expired" &&
          (result.total !== current.total || current.locale !== result.locale)
        )
          throw Error("Order mismatch")
        failures = 0
        warn(undefined)
        setStatus(result.status)
        if (result.status !== "pending") {
          stopped = true
          if (result.status === "approved") {
            settle(current)
            try {
              const save = () =>
                localStorage.setItem(
                  historyKey,
                  JSON.stringify(record(current, readOrders(localStorage.getItem(historyKey)))),
                )
              if (navigator.locks) await navigator.locks.request(historyKey, save)
              else save()
            } catch {
              if (!request.signal.aborted) warn("saveError")
            }
          }
          if (request.signal.aborted) return
          try {
            const stored = JSON.parse(sessionStorage.getItem(pendingKey) ?? "null")
            if (stored?.id === current.id) {
              sessionStorage.setItem(lastKey, JSON.stringify({ order: current, status: result.status }))
              sessionStorage.removeItem(pendingKey)
            }
          } catch {
            warn("saveError")
          }
          return
        }
      } catch {
        if (stopped || request.signal.aborted) return
        if (code) setBadCode(true)
        else {
          warn("retrying")
          failures++
        }
        if (Date.now() > current.placed + 610000) {
          try {
            sessionStorage.removeItem(pendingKey)
          } catch {
            /* Storage disabled */
          }
          setStatus("expired")
          stopped = true
          return
        }
      } finally {
        if (!request.signal.aborted) setBusy(false)
      }
      timer = setTimeout(() => check(), Math.min(15000, 2000 * 2 ** failures))
    }
    confirm.current = (code) => {
      if (!stopped) {
        setBusy(true)
        void check(code)
      }
    }
    queueMicrotask(() => {
      if (stopped) return
      try {
        current = JSON.parse(sessionStorage.getItem(pendingKey) ?? "null")
        if (!current) {
          const last = JSON.parse(sessionStorage.getItem(lastKey) ?? "null")
          if (isOrder(last?.order) && ["approved", "denied", "expired"].includes(last.status)) {
            setOrder(last.order)
            setStatus(last.status)
            return
          }
        }
        if (!validPending(current)) throw Error("Invalid session")
        setOrder(current)
        void check()
      } catch {
        try {
          sessionStorage.removeItem(pendingKey)
        } catch {
          /* Storage may be blocked. */
        }
        setStatus("expired")
      }
    })
    return () => {
      stopped = true
      active?.abort()
      clearTimeout(timer)
    }
  }, [settle, ready])
  const link = order ? window.location.origin + "/pix/" + order.id : ""
  return (
    <section className="max-w-lg mx-auto px-4 py-6 text-center">
      <div className="border rounded-2xl bg-card p-5 space-y-4">
        <p className="text-primary text-sm">{t("sim")}</p>
        {order && (
          <div className="text-sm text-muted-foreground">
            <p>#{order.id.slice(0, 8)}</p>
            <ul>
              {order.items.map((i) => (
                <li key={i.id}>
                  {i.quantity} × {i.name[locale]}
                </li>
              ))}
            </ul>
          </div>
        )}
        {status === "approved" ? (
          <CircleCheck className="mx-auto text-primary size-12" />
        ) : status === "denied" ? (
          <CircleX className="mx-auto text-destructive size-12" />
        ) : null}
        <h1 aria-live="polite" className="text-2xl font-bold">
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
              role="img"
              aria-label={t("qrAlt")}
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
                    autoCapitalize="characters"
                    spellCheck={false}
                    pattern="[A-Fa-f0-9]{8}"
                    maxLength={8}
                    size={12}
                    autoComplete="off"
                    onChange={() => setBadCode(false)}
                  />
                </label>
                <Button disabled={busy} variant="outline">
                  {t("confirmCode")}
                </Button>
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
