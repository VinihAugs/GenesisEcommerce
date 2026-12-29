import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("products.all")
import Form from "next/form"
import { getAllProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"
import { ProductsPageHeader } from "@/components/products-page-header"
import { translations, type Key } from "@/lib/i18n/translations"
import { requestLocale } from "@/lib/request"
import { search } from "@/lib/domain"
import Link from "next/link"

type Params = Record<string, string | string[] | undefined>
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [products, locale, params] = await Promise.all([getAllProducts(), requestLocale(), searchParams])
  const t = (key: Key) => translations[key][locale]
  const read = (key: string) => (typeof params[key] === "string" ? params[key].slice(0, 100) : "")
  const query = read("q"),
    category = read("category"),
    sort = read("sort")
  const categories = new Map(products.map(({ category: c }) => [c.en.toLowerCase().replaceAll(" ", "-"), c]))
  const result = search(
    products,
    locale,
    query,
    category ? (categories.get(category)?.en ?? "invalid") : "",
    sort,
  )
  const field = "rounded-lg border bg-card p-3 w-full"
  return (
    <div className="min-h-screen py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ProductsPageHeader />
      <Form
        key={JSON.stringify([query, category, sort, locale])}
        action="/products"
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 items-end"
      >
        <label>
          {t("search")}
          <input type="search" name="q" maxLength={100} defaultValue={query} className={field} />
        </label>
        <label>
          {t("category")}
          <select name="category" defaultValue={category} className={field}>
            <option value="">{t("all")}</option>
            {Array.from(categories, ([id, c]) => (
              <option key={id} value={id}>
                {c[locale]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("sort")}
          <select name="sort" defaultValue={sort} className={field}>
            <option value="">{t("standard")}</option>
            <option value="asc">{t("asc")}</option>
            <option value="desc">{t("desc")}</option>
          </select>
        </label>
        <button className="rounded-lg bg-primary text-primary-foreground p-3">{t("search")}</button>
      </Form>
      {(query || category || sort) && (
        <Link href="/products" className="inline-block underline mb-6">
          {t("clear")}
        </Link>
      )}
      {!result.length && <p role="status">{t("empty")}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {result.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
