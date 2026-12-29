import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getProductById, getRelatedProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
import { ProductDetailContent } from "@/components/product-detail-content"
import { cache } from "react"
import { requestLocale } from "@/lib/request"
import { translations } from "@/lib/i18n/translations"
const lookup = cache(getProductById)
type Props = { params: Promise<{ id: string }> }
export async function generateMetadata({ params }: Props) {
  const [p, l] = await Promise.all([lookup((await params).id), requestLocale()])
  if (!p) notFound()
  const title = p.name[l] + " | GenesiS",
    description = p.description[l]
  return { title, description, openGraph: { title, description } }
}
async function Related({ category, id }: { category: string; id: string }) {
  const [items, l] = await Promise.all([getRelatedProducts(category, id), requestLocale()])
  if (!items.length) return null
  return (
    <section className="mt-20">
      <h2 className="text-2xl font-bold mb-8">{translations["products.related"][l]}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} variant="compact" />
        ))}
      </div>
    </section>
  )
}
export default async function Page({ params }: Props) {
  const product = await lookup((await params).id)
  if (!product) notFound()
  return (
    <div className="min-h-screen py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ProductDetailContent product={product}>
        <Suspense fallback={<ProductsSkeleton count={4} />}>
          <Related category={product.category.en} id={product.id} />
        </Suspense>
      </ProductDetailContent>
    </div>
  )
}
