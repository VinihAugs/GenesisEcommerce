"use server"
import { products } from "./catalog/mock-data"
import { validProduct } from "./domain"
export async function addToCartAction(id: unknown) {
  if (typeof id !== "string" || id.length > 64) return null
  const product = products.find((p) => p.id === id)
  return product && validProduct(product) ? product : null
}
