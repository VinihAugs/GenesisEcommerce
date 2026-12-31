import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("products.all")
import Form from "next/form"
import { getAllProducts } from "@/lib/data"
import { ProductCard } from "@/components/product-card"
import { ProductsPageHeader } from "@/components/products-page-header"
import { translations, type Key } from "@/lib/i18n/translations"
import { requestLocale } from "@/lib/request"
import { search } from "@/lib/domain"
import { CatalogView } from "@/components/catalog-view"
import { SlidersHorizontal, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

type Params = Record<string, string | string[] | undefined>
import { Suspense } from "react"
import Loading from "./catalog-loading"
export default function ProductsPage(props: { searchParams: Promise<Params> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Catalog {...props} />
    </Suspense>
  )
}
async function Catalog({ searchParams }: { searchParams: Promise<Params> }) {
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

  return (
    <div className="shell shop-page">
      <nav className="crumbs">
        <Link href="/">{t("nav.home")}</Link>
        <ChevronRight />
        {t("nav.products")}
      </nav>
      <ProductsPageHeader />
      <div className="catalog">
        <Form
          id="filter"
          key={JSON.stringify([query, category, sort, locale])}
          action="/products"
          className="filters"
        >
          <div className="filter-heading">
            <SlidersHorizontal size={16} />
            {t("filters")}
            <Link href="/products">{t("clear")}</Link>
          </div>
          <label>
            {t("search")}
            <input type="search" name="q" id="search" maxLength={100} defaultValue={query} />
          </label>
          <fieldset>
            <legend>{t("category")}</legend>
            {[["", t("all")] as const, ...Array.from(categories, ([id, c]) => [id, c[locale]] as const)].map(
              ([id, name]) => (
                <label key={id}>
                  <input type="radio" name="category" value={id} defaultChecked={category === id} />
                  {name}{" "}
                  <span>
                    (
                    {id
                      ? products.filter((p) => p.category.en === categories.get(id)?.en).length
                      : products.length}
                    )
                  </span>
                </label>
              ),
            )}
          </fieldset>
          <button className="buy">
            <Search size={16} />
            {t("apply")}
          </button>
        </Form>
        <CatalogView
          count={result.length}
          sort={
            <label className="sort">
              {t("sort")}
              <select form="filter" key={sort} name="sort" defaultValue={sort}>
                <option value="">{t("standard")}</option>
                <option value="asc">{t("asc")}</option>
                <option value="desc">{t("desc")}</option>
              </select>
            </label>
          }
        >
          {!result.length && (
            <div className="empty-panel col-span-full">
              <Search />
              <p role="status">{t("empty")}</p>
              <Link href="/products" className="quiet">
                {t("clear")}
              </Link>
            </div>
          )}
          {result.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </CatalogView>
      </div>
    </div>
  )
}
