"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { ShoppingCart, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAddItem } from "@/lib/cart-context"
import { addToCartAction } from "@/lib/actions"
import type { Product } from "@/lib/data"
import { useI18n } from "@/lib/i18n"

type AddToCartButtonProps = {
  product: Product
  variant?: "default" | "icon"
  className?: string
}

function SubmitButton({ variant, className }: { variant: "default" | "icon"; className?: string }) {
  const { pending } = useFormStatus()
  const { t } = useI18n()

  if (variant === "icon") {
    return (
      <Button
        type="submit"
        aria-label={t("btn.addToCart")}
        size="icon"
        disabled={pending}
        className={["glow-border", className].filter(Boolean).join(" ")}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
      </Button>
    )
  }

  return (
    <Button
      type="submit"
      size="sm"
      disabled={pending}
      className={["glow-border", "whitespace-normal", className].filter(Boolean).join(" ")}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          {t("btn.adding")}
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4 mr-2" />
          {t("btn.addToCart")}
        </>
      )}
    </Button>
  )
}

export function AddToCartButton({ product, variant = "default", className }: AddToCartButtonProps) {
  const addItem = useAddItem()
  const [message, setMessage] = useState<"added" | "failed" | null>(null)
  const { t } = useI18n()
  async function handleAddToCart() {
    try {
      const entry = await addToCartAction(product.id)
      if (entry) {
        addItem(entry)
        setMessage("added")
      } else setMessage("failed")
    } catch {
      setMessage("failed")
    }
  }
  return (
    <form action={handleAddToCart}>
      <SubmitButton variant={variant} className={className} />
      <span className="text-sm" role="status">
        {message && t(message)}
      </span>
    </form>
  )
}
