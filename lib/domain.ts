import type { Product } from "./catalog/types"
import type { Locale } from "./i18n/types"
export type Line = Product & { quantity: number }
// Both price lists use cents. Bounds keep all eight lines within safe integer arithmetic.
export function validProduct(p: Product) {
  return (
    Boolean(p.id) &&
    Number.isSafeInteger(p.stock) &&
    p.stock > 0 &&
    p.stock <= 999 &&
    [p.price, p.priceBRL].every((n) => Number.isSafeInteger(n) && n > 0 && n <= 1_000_000_000)
  )
}
export function change<T extends Line>(lines: T[], id: string, delta: number): T[] {
  if (delta !== 1 && delta !== -1) return lines
  return lines
    .map((line) =>
      line.id === id ? { ...line, quantity: Math.min(line.stock, line.quantity + delta) } : line,
    )
    .filter((line) => line.quantity > 0)
}
export function add<T extends Product>(lines: (T & { quantity: number })[], p: T) {
  if (!validProduct(p)) return lines
  return lines.some((l) => l.id === p.id) ? change(lines, p.id, 1) : [...lines, { ...p, quantity: 1 }]
}
export function totals(lines: Line[], locale: Locale) {
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * (locale === "pt" ? l.priceBRL : l.price), 0)
  const tax = Math.round(subtotal / 10)
  return { subtotal, tax, finalTotal: subtotal + tax }
}
export function money(cents: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US", {
    style: "currency",
    currency: locale === "pt" ? "BRL" : "USD",
  }).format(cents / 100)
}
const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim()
export function search(products: Product[], locale: Locale, query: string, category: string, sort: string) {
  const term = normalize(query)
  const result = products.filter(
    (p) =>
      (!category || p.category.en === category) &&
      normalize(p.name[locale] + " " + p.description[locale]).includes(term),
  )
  const key = locale === "pt" ? "priceBRL" : "price"
  return sort === "asc" || sort === "desc"
    ? result.sort((a, b) => (a[key] - b[key]) * (sort === "asc" ? 1 : -1))
    : result
}
