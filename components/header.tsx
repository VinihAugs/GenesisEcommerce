"use client"

import { useTheme } from "next-themes"
import Link from "next/link"
import { Zap, SunMoon, Package } from "lucide-react"
import { CartButton } from "./cart-button"
import { Button } from "@/components/ui/button"
import { LanguageToggle } from "./language-toggle"
import { useI18n } from "@/lib/i18n"

export function Header() {
  const { theme, setTheme } = useTheme()
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Zap className="hidden min-[370px]:block h-8 w-8 text-primary transition-all group-hover:scale-110" />
              <div className="absolute inset-0 blur-lg bg-primary/50 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight glow-text">
              Gene<span className="text-primary">S</span>iS
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/products"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {t("nav.products")}
            </Link>
            <Link
              href="/about"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {t("nav.about")}
            </Link>
          </nav>

          <div className="flex items-center gap-1">
            <LanguageToggle />
            <Button
              size="icon"
              variant="ghost"
              aria-label={t("theme")}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <SunMoon />
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden md:inline-flex gap-2 border-primary/30 hover:border-primary hover:bg-primary/10"
            >
              <Link href="/dev-mode">{t("nav.devMode")}</Link>
            </Button>
            <Button asChild variant="ghost" size="icon">
              <Link href="/orders" aria-label={t("orders")} title={t("orders")}>
                <Package />
              </Link>
            </Button>
            <CartButton />
          </div>
        </div>
      </div>
      <nav className="md:hidden flex justify-around text-sm pb-3">
        <Link href="/">{t("nav.home")}</Link>
        <Link href="/products">{t("nav.products")}</Link>
        <Link href="/about">{t("nav.about")}</Link>
        <Link href="/dev-mode">{t("nav.devMode")}</Link>
      </nav>
    </header>
  )
}
