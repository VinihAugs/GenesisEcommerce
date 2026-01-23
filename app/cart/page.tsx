"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalUSD, totalBRL, clearCart } = useCart()
  const { t, locale, formatPrice, getLocalizedText } = useI18n()

  const subtotal = locale === "pt" ? totalBRL : totalUSD
  const tax = Math.round(subtotal * 0.1)
  const finalTotal = Math.round(subtotal * 1.1)

  const formatCartPrice = (priceUSD: number, priceBRL: number) => {
    if (locale === "pt") {
      return `R$ ${priceBRL.toLocaleString("pt-BR")}`
    }
    return `$${priceUSD.toLocaleString("en-US")}`
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20 space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h1 className="text-3xl font-bold">{t("cart.empty")}</h1>
            <p className="text-muted-foreground max-w-md mx-auto">{t("cart.empty.desc")}</p>
            <Link href="/">
              <Button size="lg" className="glow-border">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("cart.continue")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("cart.continue")}
            </Link>
            <h1 className="text-3xl font-bold glow-text">{t("cart.title")}</h1>
            <p className="text-muted-foreground mt-1">
              {items.length} {items.length === 1 ? "item" : "items"}{" "}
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
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const itemName = getLocalizedText(item.name)
              const itemPrice = locale === "pt" ? item.priceBRL : item.price
              const itemSubtotal = itemPrice * item.quantity

              return (
                <div
                  key={item.id}
                  className="flex gap-4 bg-card rounded-xl border border-border p-4 hover:border-primary/30 transition-colors"
                >
                  {/* Image */}
                  <Link
                    href={`/products/${item.id}`}
                    className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0"
                  >
                    <Image src={item.image || "/placeholder.svg"} alt={itemName} fill className="object-cover" />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.id}`}>
                      <h3 className="font-semibold hover:text-primary transition-colors truncate">{itemName}</h3>
                    </Link>
                    <p className="text-lg font-bold mt-1">{formatCartPrice(item.price, item.priceBRL)}</p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{t("cart.subtotal")}</p>
                    <p className="text-xl font-bold">
                      {locale === "pt"
                        ? `R$ ${itemSubtotal.toLocaleString("pt-BR")}`
                        : `$${itemSubtotal.toLocaleString("en-US")}`}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl border border-border p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-6">{locale === "en" ? "Order Summary" : "Resumo do Pedido"}</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                  <span>
                    {locale === "pt"
                      ? `R$ ${subtotal.toLocaleString("pt-BR")}`
                      : `$${subtotal.toLocaleString("en-US")}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.shipping")}</span>
                  <span className="text-primary">{t("cart.free")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("cart.tax")}</span>
                  <span>
                    {locale === "pt" ? `R$ ${tax.toLocaleString("pt-BR")}` : `$${tax.toLocaleString("en-US")}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-border my-4" />

              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold">{t("cart.total")}</span>
                <span className="text-2xl font-bold glow-text">
                  {locale === "pt"
                    ? `R$ ${finalTotal.toLocaleString("pt-BR")}`
                    : `$${finalTotal.toLocaleString("en-US")}`}
                </span>
              </div>

              <Button className="w-full glow-border" size="lg">
                <Zap className="h-4 w-4 mr-2" />
                {t("cart.checkout")}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">{t("cart.demo")}</p>

              {/* Tech note */}
              <div className="mt-6 p-3 bg-muted/50 rounded-lg">
                <p className="text-xs font-mono text-muted-foreground">{t("cart.techNote")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
