"use client"

import Image from "next/image"
import Link from "next/link"
import { Star } from "lucide-react"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { FavoriteButton } from "@/components/favorite-button"
import type { Product } from "@/lib/data"
import { useI18n } from "@/lib/i18n"

type ProductCardProps = {
  product: Product
  variant?: "default" | "compact"
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const isCompact = variant === "compact"
  const { t, locale, formatPrice, getLocalizedText } = useI18n()

  const productName = getLocalizedText(product.name)
  const productDescription = getLocalizedText(product.description)
  const productCategory = getLocalizedText(product.category)
  const formattedPrice = formatPrice(product.price, product.priceBRL)

  return (
    <div className="group relative bg-card rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5 h-full flex flex-col">
      {/* Image */}
      <Link href={`/products/${product.id}`} className="block">
        <div className={`relative overflow-hidden ${isCompact ? "aspect-square" : "aspect-[4/3]"}`}>
          <Image
            src={product.image || "/placeholder.svg"}
            alt={productName}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

          {/* Stock badge */}
          {product.stock < 10 && (
            <div className="absolute top-3 left-3 bg-accent text-accent-foreground text-xs font-bold px-2 py-1 rounded-full">
              {locale === "en" ? `Only ${product.stock} left` : `Apenas ${product.stock} restantes`}
            </div>
          )}
        </div>
      </Link>

      {/* Favorite button */}
      <div className="absolute top-3 right-3">
        <FavoriteButton productId={product.id} />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <p className="text-xs text-primary font-medium mb-1">{productCategory}</p>
          <Link href={`/products/${product.id}`}>
            <h3
              className={`font-semibold hover:text-primary transition-colors ${
                isCompact ? "text-sm line-clamp-1" : "text-lg line-clamp-2"
              }`}
            >
              {productName}
            </h3>
          </Link>
        </div>

        {!isCompact && <p className="text-sm text-muted-foreground line-clamp-2">{productDescription}</p>}

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm font-medium">{product.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">
            ({product.reviews.toLocaleString(locale === "pt" ? "pt-BR" : "en-US")} {t("products.reviews")})
          </span>
        </div>

        {/* Price and CTA */}
        <div className="flex flex-col gap-3 pt-2 border-t border-border mt-auto">
          <div className="min-w-0">
            <span className="text-2xl font-bold">{formattedPrice}</span>
          </div>
          <AddToCartButton product={product} variant={isCompact ? "icon" : "default"} className={isCompact ? undefined : "w-full"} />
        </div>
      </div>
    </div>
  )
}
