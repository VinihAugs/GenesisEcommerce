"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Heart, Search, Package, Moon, Sun, ChevronDown, CodeXml } from "lucide-react"
import { useTheme } from "next-themes"
import { useRef } from "react"
import { useI18n } from "@/lib/i18n"
import { Brand } from "./brand"
import { CartButton } from "./cart-button"
import { LanguageToggle } from "./language-toggle"
import { useFavorites } from "./favorite-button"
import type { Category } from "@/lib/data"

export function Header({ categories }: { categories: Pick<Category, "id" | "name">[] }) {
  const { theme, setTheme } = useTheme(),
    { t, locale } = useI18n(),
    path = usePathname(),
    { ids } = useFavorites()
  const menu = useRef<HTMLDetailsElement>(null)
  function close() {
    if (menu.current) menu.current.open = false
  }
  return (
    <header className="mast">
      <div className="shell nav-layout">
        <Brand />
        <nav aria-label={locale === "pt" ? "Principal" : "Main"}>
          <Link aria-current={path === "/" ? "page" : undefined} href="/">
            {t("nav.home")}
          </Link>
          <Link aria-current={path.startsWith("/products") ? "page" : undefined} href="/products">
            {t("nav.products")}
          </Link>
          <details
            ref={menu}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) close()
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                close()
                menu.current?.querySelector("summary")?.focus()
              }
            }}
          >
            <summary>
              {t("groups")}
              <ChevronDown size={14} />
            </summary>
            <div>
              {categories.map((c) => (
                <Link key={c.id} href={"/products?category=" + c.id} onClick={close}>
                  {c.name[locale]}
                </Link>
              ))}
              <Link href="/#categories" onClick={close}>
                {t("products.categories")}
              </Link>
            </div>
          </details>
          <Link href="/dev-mode" aria-current={path === "/dev-mode" ? "page" : undefined}>
            <CodeXml size={16} />
            {t("nav.devMode")}
          </Link>
        </nav>
        <div className="utilities">
          <Link href="/products#search" aria-label={t("search")} title={t("search")}>
            <Search />
          </Link>
          <Link href="/favorites" aria-label={t("saved")} title={t("saved")}>
            <Heart className={ids.length ? "fill-primary text-primary" : ""} />
          </Link>
          <Link href="/orders" aria-label={t("orders")} title={t("orders")}>
            <Package />
          </Link>
          <CartButton />
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={t("theme")}
            title={t("theme")}
          >
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </button>
        </div>
      </div>
    </header>
  )
}
