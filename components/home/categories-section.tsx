import { getCategories } from "@/lib/data"
import { CategoryCard } from "@/components/category-card"

export async function CategoriesSection() {
  const categories = await getCategories()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  )
}
