"use client"
import Image from "next/image"
import Link from "next/link"
import { Star } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import { FavoriteButton } from "./favorite-button"
import type { Product } from "@/lib/data"
import { useI18n } from "@/lib/i18n"
export function ProductCard({ product: p }: { product: Product; variant?: "default" | "compact" }) {
  const { t, locale, formatPrice } = useI18n()
  return (
    <div className="product">
      <Link className="product-link" href={"/products/" + p.id}>
        <div className="photo">
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width:1100px) 390px,(min-width:600px) 45vw, 95vw"
            className="object-cover"
          />
        </div>
        <div className="info">
          <small>{p.category[locale]}</small>
          <h3>{p.name[locale]}</h3>
        </div>
      </Link>
      <FavoriteButton productId={p.id} name={p.name[locale]} />
      <div className="price-row">
        <div>
          <strong>{formatPrice(p.price, p.priceBRL)}</strong>
          <p>
            <Star size={14} fill="currentColor" />
            {p.rating}
            <span>
              ({p.reviews.toLocaleString(locale)}
              <span className="sr-only"> {t("products.reviews")}</span>)
            </span>
            <span>{p.stock ? p.stock + " " + t("stock") : t("soldOut")}</span>
          </p>
        </div>
        <AddToCartButton product={p} variant="icon" />
      </div>
    </div>
  )
}
