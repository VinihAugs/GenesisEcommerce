"use server"

import { revalidatePath } from "next/cache"

const favorites = new Set<string>()

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function addToCartAction(productId: string, productName: string) {
  await delay(1500)

  console.log(`[Server Action] Added ${productName} (${productId}) to cart`)

  revalidatePath("/")

  return { success: true, message: `${productName} added to cart!` }
}

export async function toggleFavoriteAction(productId: string) {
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
