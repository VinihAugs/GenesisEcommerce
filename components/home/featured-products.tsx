import { getFeaturedProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"

export async function FeaturedProducts() {
  const products = await getFeaturedProducts()

  return (
    <div className="product-grid featured">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
