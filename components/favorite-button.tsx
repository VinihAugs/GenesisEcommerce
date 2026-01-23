"use client"

import { useFormStatus } from "react-dom"
import { Heart, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toggleFavoriteAction } from "@/lib/actions"
import { useState } from "react"

type FavoriteButtonProps = {
  productId: string
  initialFavorited?: boolean
}

function SubmitButton({ isFavorited }: { isFavorited: boolean }) {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      size="icon"
      variant="ghost"
      disabled={pending}
      className="bg-background/80 backdrop-blur-sm hover:bg-background"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart className={`h-4 w-4 transition-colors ${isFavorited ? "fill-accent text-accent" : ""}`} />
      )}
    </Button>
  )
}

export function FavoriteButton({ productId, initialFavorited = false }: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(initialFavorited)

  async function handleToggle() {
    const result = await toggleFavoriteAction(productId)
    if (result.success) {
      setIsFavorited(result.isFavorited)
    }
  }

  return (
    <form action={handleToggle}>
      <SubmitButton isFavorited={isFavorited} />
    </form>
  )
}
