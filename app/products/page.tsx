import { Suspense } from "react"
import { getAllProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
import { ProductsPageHeader } from "@/components/products-page-header"

async function ProductsGrid() {
  const products = await getAllProducts()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ProductsPageHeader />

        {/* Products Grid with Suspense */}
        <div className="flex items-center justify-end mb-6">
          <div className="text-xs font-mono text-muted-foreground bg-muted px-3 py-1 rounded-full">RSC + 1s delay</div>
        </div>

        <Suspense fallback={<ProductsSkeleton count={8} />}>
          <ProductsGrid />
        </Suspense>
      </div>
    </div>
  )
}
