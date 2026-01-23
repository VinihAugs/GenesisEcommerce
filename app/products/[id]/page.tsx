import { Suspense } from "react"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Star, Shield, Truck, RotateCcw, Package } from "lucide-react"
import { getProductById, getRelatedProducts } from "@/lib/data"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { FavoriteButton } from "@/components/favorite-button"
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
import { ProductCard } from "@/components/product-card"
import { ProductDetailContent } from "@/components/product-detail-content"

type ProductPageProps = {
  params: Promise<{ id: string }>
}

// Related products component with artificial delay
async function RelatedProducts({ category, excludeId }: { category: string; excludeId: string }) {
  const products = await getRelatedProducts(category, excludeId)

  if (products.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} variant="compact" />
      ))}
    </div>
  )
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = await getProductById(id)

  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductDetailContent product={product}>
          {/* Related Products with Suspense */}
          <section className="mt-20">
            <Suspense fallback={<ProductsSkeleton count={4} />}>
              <RelatedProducts category={product.category} excludeId={product.id} />
            </Suspense>
          </section>
        </ProductDetailContent>
      </div>
    </div>
  )
}
