import { categories, products } from "@/lib/catalog/mock-data"
import type { Category, Product } from "@/lib/catalog/types"

function delay(ms: number): Promise<void> {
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

export async function getCategories(): Promise<Category[]> {
  await delay(1500)
  return categories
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


