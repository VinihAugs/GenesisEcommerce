"use client"

import { useI18n } from "@/lib/i18n"

export function ProductsPageHeader() {
  const { t } = useI18n()

  return (
    <div className="mb-12">
      <h1 className="text-4xl font-bold glow-text">{t("products.all")}</h1>
      <p className="text-muted-foreground mt-2">{t("products.all.desc")}</p>
    </div>
  )
}
