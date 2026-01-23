"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Star, Shield, Truck, RotateCcw, Package } from "lucide-react"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { FavoriteButton } from "@/components/favorite-button"
import type { Product } from "@/lib/data"
import { useI18n } from "@/lib/i18n"
import type { ReactNode } from "react"

type ProductDetailContentProps = {
  product: Product
  children: ReactNode
}

export function ProductDetailContent({ product, children }: ProductDetailContentProps) {
  const { t, locale, formatPrice, getLocalizedText } = useI18n()

  const productName = getLocalizedText(product.name)
  const productDescription = getLocalizedText(product.description)
  const productCategory = getLocalizedText(product.category)
  const formattedPrice = formatPrice(product.price, product.priceBRL)
  const freeShippingText =
    locale === "en" ? "Free shipping on orders over $500" : "Frete grátis para pedidos acima de R$ 2.500"

  return (
    <>
      {/* Breadcrumb */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("btn.backToHome")}
      </Link>

      {/* Product Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="relative">
          <div className="aspect-square rounded-2xl overflow-hidden border border-border bg-card">
            <Image
              src={product.image || "/placeholder.svg"}
              alt={productName}
              fill
              className="object-cover"
              priority
            />
          </div>
          {/* Favorite */}
          <div className="absolute top-4 right-4">
            <FavoriteButton productId={product.id} />
          </div>
          {/* Stock badge */}
          {product.stock < 10 && (
            <div className="absolute top-4 left-4 bg-accent text-accent-foreground text-sm font-bold px-3 py-1 rounded-full">
              {locale === "en" ? `Only ${product.stock} left!` : `Apenas ${product.stock} restantes!`}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <p className="text-primary font-medium mb-2">{productCategory}</p>
            <h1 className="text-4xl font-bold glow-text">{productName}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${i < Math.floor(product.rating) ? "fill-primary text-primary" : "text-muted"}`}
                />
              ))}
            </div>
            <span className="font-medium">{product.rating}</span>
            <span className="text-muted-foreground">
              ({product.reviews.toLocaleString(locale === "pt" ? "pt-BR" : "en-US")} {t("products.reviews")})
            </span>
          </div>

          {/* Price */}
          <div className="py-4 border-y border-border">
            <span className="text-5xl font-bold">{formattedPrice}</span>
            <p className="text-sm text-muted-foreground mt-1">{freeShippingText}</p>
          </div>

          {/* Description */}
          <p className="text-muted-foreground text-lg leading-relaxed">{productDescription}</p>

          {/* Add to Cart - Server Action */}
          <div className="flex gap-4">
            <AddToCartButton product={product} variant="default" />
            <div className="text-xs font-mono text-muted-foreground bg-muted px-3 py-2 rounded-lg flex items-center">
              Server Action + useFormStatus
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4 pt-6">
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{t("product.warranty")}</p>
                <p className="text-muted-foreground text-xs">{t("product.warranty.desc")}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{t("product.shipping")}</p>
                <p className="text-muted-foreground text-xs">{t("product.shipping.desc")}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{t("product.returns")}</p>
                <p className="text-muted-foreground text-xs">{t("product.returns.desc")}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">
                  {product.stock} {t("products.inStock")}
                </p>
                <p className="text-muted-foreground text-xs">{t("products.readyToShip")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section Header */}
      <div className="mt-20 flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">{t("products.related")}</h2>
          <p className="text-muted-foreground mt-1">
            {t("products.related.desc")} {productCategory}
          </p>
        </div>
        <div className="text-xs font-mono text-muted-foreground bg-muted px-3 py-1 rounded-full">RSC + 1.5s delay</div>
      </div>

      {children}
    </>
  )
}
