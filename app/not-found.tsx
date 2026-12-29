"use client"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"
export default function Missing() {
  const { t } = useI18n()
  return (
    <section className="text-center py-24">
      <h1 className="text-3xl mb-4">{t("missing")}</h1>
      <Link className="underline" href="/products">
        {t("nav.products")}
      </Link>
    </section>
  )
}
