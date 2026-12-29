"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { Category } from "@/lib/data"
import { useI18n } from "@/lib/i18n"

type CategoryCardProps = {
  category: Category & { productCount: number }
}

export function CategoryCard({ category }: CategoryCardProps) {
  const { locale, getLocalizedText } = useI18n()

  const categoryName = getLocalizedText(category.name)
  const categoryDescription = getLocalizedText(category.description)
  const productsText =
    category.productCount === 1
      ? locale === "en"
        ? "product"
        : "produto"
      : locale === "en"
        ? "products"
        : "produtos"

  return (
    <Link
      href={`/products?category=${category.id}`}
      className="group relative bg-card rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-all"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={category.image || "/placeholder.svg"}
          alt={categoryName}
          fill
          sizes="(min-width:1024px) 380px, (min-width:768px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
      </div>

      <div className="absolute bg-background/90 bottom-0 left-0 right-0 p-4">
        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{categoryName}</h3>
        <p className="text-sm text-muted-foreground line-clamp-1">{categoryDescription}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-primary">
            {category.productCount} {productsText}
          </span>
          <ArrowRight className="h-4 w-4 text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </div>
      </div>
    </Link>
  )
}
