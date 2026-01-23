import { Suspense } from "react"
import { HeroSection } from "@/components/home/hero-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { RecommendedProducts } from "@/components/home/recommended-products"
import { CategoriesSection } from "@/components/home/categories-section"
import { TechShowcase } from "@/components/home/tech-showcase"
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
import { CategoriesSkeleton } from "@/components/skeletons/categories-skeleton"
import { HomeSectionHeader } from "@/components/home/section-header"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero loads instantly - no data fetching */}
      <HeroSection />

      {/* Tech showcase badge - also instant */}
      <TechShowcase />

      {/* Featured Products - wrapped in Suspense with 2s delay */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <HomeSectionHeader
          titleKey="products.featured"
          descKey="products.featured.desc"
          badge="RSC + 2s delay"
        />
        <Suspense fallback={<ProductsSkeleton count={3} />}>
          <FeaturedProducts />
        </Suspense>
      </section>

      {/* Categories - wrapped in Suspense with 1.5s delay */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-card/30">
        <HomeSectionHeader
          titleKey="products.categories"
          descKey="products.categories.desc"
          badge="RSC + 1.5s delay"
        />
        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoriesSection />
        </Suspense>
      </section>

      {/* Recommended Products - wrapped in Suspense with 3s delay */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <HomeSectionHeader
          titleKey="products.recommended"
          descKey="products.recommended.desc"
          badge="RSC + 3s delay"
        />
        <Suspense fallback={<ProductsSkeleton count={4} />}>
          <RecommendedProducts />
        </Suspense>
      </section>
    </div>
  )
}
