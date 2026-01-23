"use server"

import { revalidatePath } from "next/cache"

// Simulated server-side state (in production, this would be a database)
const favorites = new Set<string>()

// Artificial delay to demonstrate loading states
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function addToCartAction(productId: string, productName: string) {
  // Simulate server processing time
  await delay(1500)

  // In a real app, this would update a database
  console.log(`[Server Action] Added ${productName} (${productId}) to cart`)

  // Revalidate to update any cached data
  revalidatePath("/")

  return { success: true, message: `${productName} added to cart!` }
}

export async function toggleFavoriteAction(productId: string) {
  // Simulate server processing time
  await delay(1000)

  const isFavorited = favorites.has(productId)

  if (isFavorited) {
    favorites.delete(productId)
  } else {
    favorites.add(productId)
  }

  console.log(`[Server Action] Toggled favorite for ${productId}. Now: ${!isFavorited}`)

  revalidatePath("/")
  revalidatePath(`/products/${productId}`)

  return { success: true, isFavorited: !isFavorited }
}

export async function getFavoriteStatus(productId: string) {
  return favorites.has(productId)
}
