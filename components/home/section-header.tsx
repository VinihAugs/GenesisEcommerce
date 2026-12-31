"use client"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import type { Key } from "@/lib/i18n/translations"
export function HomeSectionHeader({ titleKey }: { titleKey: Key }) {
  const { t } = useI18n()
  return (
    <div className="section-title">
      <h2>{t(titleKey)}</h2>
      <Link href="/products">
        {t("viewAll")} <ArrowRight size={17} />
      </Link>
    </div>
  )
}
