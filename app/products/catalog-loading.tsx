import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
export default function Loading() {
  return (
    <div className="shell shop-page" aria-busy="true">
      <div className="bg-muted w-48 h-10 mb-8 animate-pulse rounded-lg" />
      <ProductsSkeleton count={8} />
    </div>
  )
}
