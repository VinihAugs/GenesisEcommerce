import { categories, products } from "@/lib/catalog/mock-data"
import type { Category, Product } from "@/lib/catalog/types"

function delay(ms: number): Promise<void> {
  if (process.env.NODE_ENV !== "development" || process.env.DEMO_LATENCY !== "1") return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getFeaturedProducts(): Promise<Product[]> {
  await delay(2000)
  return products.filter((p) => p.featured)
}

export async function getRecommendedProducts(): Promise<Product[]> {
  await delay(3000)
  return products.slice(3, 7)
}

export async function getCategories(): Promise<(Category & { productCount: number })[]> {
  await delay(1500)
  return categories.map((c) => ({
    ...c,
    productCount: products.filter((p) => p.category.en === c.name.en).length,
  }))
}

export async function getAllProducts(): Promise<Product[]> {
  await delay(1000)
  return products
}

export async function getProductById(id: string): Promise<Product | null> {
  await delay(800)
  return products.find((p) => p.id === id) || null
}

export async function getRelatedProducts(categoryName: string, excludeId: string): Promise<Product[]> {
  await delay(1500)
  return products.filter((p) => p.category.en === categoryName && p.id !== excludeId).slice(0, 4)
}
