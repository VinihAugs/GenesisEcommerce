"use client"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { ZoomIn, X, Star, ChevronRight } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import { FavoriteButton } from "./favorite-button"
import type { Product } from "@/lib/data"
import { useI18n } from "@/lib/i18n"
import { useCart } from "@/lib/cart-context"

export function ProductDetailContent({ product: p, children }: { product: Product; children: ReactNode }) {
  const { t, locale, formatPrice } = useI18n(),
    name = p.name[locale]
  const viewer = useRef<HTMLDialogElement>(null)
  const [amount, setAmount] = useState(1)
  const { items } = useCart()
  const left = p.stock - (items.find((i) => i.id === p.id)?.quantity ?? 0)
  const units = Math.max(1, Math.min(amount, left))
  return (
    <>
      <nav className="crumbs">
        <Link href="/">{t("nav.home")}</Link>
        <ChevronRight />
        <Link href="/products">{t("nav.products")}</Link>
        <ChevronRight />
        <Link href={"/products?category=" + p.category.en.toLowerCase().replaceAll(" ", "-")}>
          {p.category[locale]}
        </Link>
      </nav>
      <div className="detail">
        <button
          className="gallery"
          aria-label={t("zoom") + " · " + name}
          onClick={() => viewer.current?.showModal()}
        >
          <Image
            src={p.image}
            alt={name}
            fill
            sizes="(min-width:1024px) 580px,95vw"
            preload
            className="object-cover"
          />
          <ZoomIn />
        </button>
        <dialog ref={viewer} aria-label={name} className="viewer">
          <button onClick={() => viewer.current?.close()} aria-label={t("close")}>
            <X />
          </button>
          <Image src={p.image} alt={name} width={960} height={960} sizes="95vw" />
        </dialog>
        <div className="detail-copy">
          <span className="kicker">{p.category[locale]}</span>
          <h1>{name}</h1>
          <p className="rating">
            <Star size={18} fill="currentColor" />
            {p.rating} ({p.reviews.toLocaleString(locale)} {t("products.reviews")})
          </p>
          <strong>{formatPrice(p.price, p.priceBRL)}</strong>
          <p>{p.description[locale]}</p>
          <div className="stock">{p.stock ? p.stock + " " + t("stock") : t("soldOut")}</div>
          <div className="purchase">
            <label>
              {t("quantity")}
              <select value={units} disabled={!left} onChange={(e) => setAmount(Number(e.target.value))}>
                {Array.from({ length: Math.max(left, 1) }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            <AddToCartButton product={p} quantity={units} className="buy" />
            <FavoriteButton productId={p.id} name={name} />
          </div>
        </div>
      </div>
      {children}
    </>
  )
}
