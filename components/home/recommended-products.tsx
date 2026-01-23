import { getRecommendedProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"

export async function RecommendedProducts() {
  const products = await getRecommendedProducts()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} variant="compact" />
      ))}
    </div>
  )
}
