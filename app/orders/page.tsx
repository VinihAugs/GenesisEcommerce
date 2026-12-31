"use client"
import Link from "next/link"
import { useSyncExternalStore } from "react"
import { useI18n } from "@/lib/i18n"
import { money } from "@/lib/domain"
import { historyKey, readOrders } from "@/lib/orders"
function subscribe(update: () => void) {
  window.addEventListener("storage", update)
  return () => window.removeEventListener("storage", update)
}
function snapshot() {
  try {
    return localStorage.getItem(historyKey) ?? "[]"
  } catch {
    return null
  }
}
export default function Orders() {
  const { locale, t } = useI18n()
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined)
  const orders = readOrders(raw ?? null)
  const dates = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", { dateStyle: "medium" })
  return (
    <section className="history max-w-3xl mx-auto py-12 px-5 space-y-5">
      <h1 className="text-3xl font-bold">{t("orders")}</h1>
      <p className="text-muted-foreground">{t("localOnly")}</p>
      {!orders.length && (
        <p className="empty-panel" role="status">
          {t(raw === undefined ? "loading" : raw === null ? "saveError" : "emptyOrders")}
        </p>
      )}
      {orders.map((order) => (
        <article key={order.id} className="rounded-xl border bg-card p-5 space-y-4 break-words">
          <h2 className="stamp">
            {t("approved")} · #{order.id.slice(0, 8)}
          </h2>
          <p>
            {dates.format(order.placed)} <strong>{money(order.total, order.locale)}</strong>
          </p>
          <ul className="divide-y">
            {order.items.map((item) => (
              <li className="py-3" key={item.id}>
                {item.quantity} ×{" "}
                <Link className="hover:underline" href={"/products/" + encodeURIComponent(item.id)}>
                  {item.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            {t("delivery")} · {dates.format(order.placed + 5 * 86400000)}
          </p>
        </article>
      ))}
      <Link className="buy" href="/products">
        {t("nav.products")}
      </Link>
    </section>
  )
}
