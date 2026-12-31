import { Suspense } from "react"
import { HeroSection } from "@/components/home/hero-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { RecommendedProducts } from "@/components/home/recommended-products"
import { CategoriesSection } from "@/components/home/categories-section"
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton"
import { CategoriesSkeleton } from "@/components/skeletons/categories-skeleton"
import { HomeSectionHeader } from "@/components/home/section-header"
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <div className="shell collections">
        <section>
          <HomeSectionHeader titleKey="products.featured" />
          <Suspense fallback={<ProductsSkeleton count={3} />}>
            <FeaturedProducts />
          </Suspense>
        </section>
        <section id="categories">
          <HomeSectionHeader titleKey="products.categories" />
          <Suspense fallback={<CategoriesSkeleton />}>
            <CategoriesSection />
          </Suspense>
        </section>
        <section>
          <HomeSectionHeader titleKey="products.recommended" />
          <Suspense fallback={<ProductsSkeleton count={4} />}>
            <RecommendedProducts />
          </Suspense>
        </section>
      </div>
    </>
  )
}
