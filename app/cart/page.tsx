"use client"

import { CheckoutButton } from "@/components/checkout-button"
import { pendingKey } from "@/lib/orders"
import { useSyncExternalStore } from "react"
import { money, totals } from "@/lib/domain"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"

const subscribe = () => () => {}
function pending() {
  try {
    return Boolean(sessionStorage.getItem(pendingKey))
  } catch {
    return false
  }
}
export default function CartPage() {
  const { t, locale, formatPrice, getLocalizedText } = useI18n()
  const hasSession = useSyncExternalStore(subscribe, pending, () => false)
  const resume = hasSession ? (
    <Link className="block text-primary underline text-center my-3" href="/checkout">
      {t("resume")}
    </Link>
  ) : null
  const { ready, items, updateQuantity, removeItem, clearCart } = useCart()

  const { subtotal, tax, finalTotal } = totals(items, locale)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)
  if (!ready) return <p role="status">{t("loading")}</p>
  if (items.length === 0) {
    return (
      <div className="cart-page py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="empty-panel">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h1 className="text-3xl font-bold">{t("cart.empty")}</h1>
            {resume}
            <p className="text-muted-foreground max-w-md mx-auto">{t("cart.empty.desc")}</p>
            <Button asChild size="lg" className="glow-border">
              <Link href="/products">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("cart.continue")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
          <div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("cart.continue")}
            </Link>
            <h1 className="text-3xl font-bold glow-text">{t("cart.title")}</h1>
            <p aria-live="polite" className="text-muted-foreground mt-1">
              {count} {count === 1 ? "item" : locale === "pt" ? "itens" : "items"}{" "}
              {locale === "en" ? "in your cart" : "no seu carrinho"}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={clearCart}
            className="text-destructive hover:text-destructive bg-transparent"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {t("cart.clear")}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const itemName = getLocalizedText(item.name)
              const itemPrice = locale === "pt" ? item.priceBRL : item.price
              const itemSubtotal = itemPrice * item.quantity

              return (
                <div
                  key={item.id}
                  className="cart-line flex flex-col sm:flex-row gap-4 bg-card rounded-xl border border-border p-4 hover:border-primary/30 transition-colors"
                >
                  <Link
                    href={`/products/${item.id}`}
                    className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0"
                  >
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={itemName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.id}`}>
                      <h2 className="font-semibold hover:text-primary transition-colors">{itemName}</h2>
                    </Link>
                    <p className="text-lg font-bold mt-1 text-primary">
                      {formatPrice(item.price, item.priceBRL)}
                    </p>

                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          aria-label={t("minus") + " " + itemName}
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={item.quantity >= item.stock}
                          aria-label={t("plus") + " " + itemName}
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        aria-label={t("remove") + " " + itemName}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{t("cart.subtotal")}</p>
                    <p className="text-xl font-bold" aria-live="polite">
                      {money(itemSubtotal, locale)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="summary bg-card rounded-xl border border-border p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-6">
                {locale === "en" ? "Order Summary" : "Resumo do Pedido"}
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                  <span>{money(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.shipping")}</span>
                  <span className="text-primary">{t("cart.free")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.tax")}</span>
                  <span>{money(tax, locale)}</span>
                </div>
              </div>

              <div className="border-t border-border my-4" />

              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold">{t("cart.total")}</span>
                <span aria-live="polite" className="text-2xl font-bold text-primary">
                  {money(finalTotal, locale)}
                </span>
              </div>

              {resume ?? <CheckoutButton />}
              <p className="text-xs text-muted-foreground text-center mt-4">{t("cart.demo")}</p>

              <Link className="block text-center text-primary mt-4 underline" href="/orders">
                {t("orders")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
