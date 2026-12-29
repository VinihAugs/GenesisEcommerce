"use client"

import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { useI18n } from "@/lib/i18n"
import Link from "next/link"

export function CartButton() {
  const { t } = useI18n()
  const { items } = useCart()
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link href="/cart" aria-label={t("cart.title") + " " + itemCount}>
        <ShoppingCart className="h-5 w-5" />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center animate-pulse-glow">
            {itemCount}
          </span>
        )}
      </Link>
    </Button>
  )
}
