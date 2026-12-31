"use client"
import Link from "next/link"
import { Heart } from "lucide-react"
import { useFavorites } from "./favorite-button"
import { ProductCard } from "./product-card"
import { useI18n } from "@/lib/i18n"
import type { Product } from "@/lib/data"
export function SavedProducts({ products }: { products: Product[] }) {
  const { ids } = useFavorites(),
    { t } = useI18n()
  return (
    <section className="shell shop-page">
      <h1>{t("saved")}</h1>
      <p className="text-muted-foreground mb-8">{t("sessionHint")}</p>
      {ids.length ? (
        <div className="product-grid">
          {products
            .filter((p) => ids.includes(p.id))
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      ) : (
        <div className="empty-panel">
          <Heart />
          <p>{t("emptySaved")}</p>
          <Link href="/products" className="buy">
            {t("hero.cta.explore")}
          </Link>
        </div>
      )}
    </section>
  )
}
