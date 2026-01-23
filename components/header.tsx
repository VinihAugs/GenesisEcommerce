"use client"

import Link from "next/link"
import { Zap } from "lucide-react"
import { CartButton } from "./cart-button"
import { Button } from "@/components/ui/button"
import { LanguageToggle } from "./language-toggle"
import { useI18n } from "@/lib/i18n"

export function Header() {
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Zap className="h-8 w-8 text-primary transition-all group-hover:scale-110" />
              <div className="absolute inset-0 blur-lg bg-primary/50 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-xl font-bold tracking-tight glow-text">
              Gene<span className="text-primary">S</span>iS
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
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

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-2 border-primary/30 hover:border-primary hover:bg-primary/10"
            >
              <Link href="/dev-mode">{t("nav.devMode")}</Link>
            </Button>
            <CartButton />
          </div>
        </div>
      </div>
    </header>
  )
}
