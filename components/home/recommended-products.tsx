import { getRecommendedProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"

export async function RecommendedProducts() {
  const products = await getRecommendedProducts()

  return (
    <div className="product-grid recommended">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} variant="compact" />
      ))}
    </div>
  )
}
