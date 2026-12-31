"use client"
import { createContext, useContext, useState, type ReactNode } from "react"
import { Heart } from "lucide-react"
import { Button } from "./ui/button"
import { useI18n } from "@/lib/i18n"
const Favorites = createContext<{ ids: string[]; toggle: (id: string) => void } | null>(null)
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, set] = useState<string[]>([])
  return (
    <Favorites.Provider
      value={{
        ids,
        toggle: (id) => set((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      }}
    >
      {children}
    </Favorites.Provider>
  )
}
export function useFavorites() {
  const value = useContext(Favorites)
  if (!value) throw Error("Missing FavoritesProvider")
  return value
}
export function FavoriteButton({ productId, name }: { productId: string; name: string }) {
  const { t } = useI18n()
  const value = useFavorites()
  const pressed = value.ids.includes(productId)
  return (
    <Button
      aria-label={t("favorite") + " " + name}
      aria-pressed={pressed}
      onClick={() => value.toggle(productId)}
      size="icon"
      variant="ghost"
      className="heart"
    >
      <Heart className={pressed ? "fill-accent text-accent" : ""} />
    </Button>
  )
}
