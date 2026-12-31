"use client"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import { Brand } from "./brand"
export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="store-foot">
      <div className="shell">
        <Brand />
        <div className="foot-links">
          <Link href="/products">{t("nav.products")}</Link>
          <Link href="/favorites">{t("saved")}</Link>
          <Link href="/orders">{t("orders")}</Link>
          <Link href="/about">{t("nav.about")}</Link>
          <Link href="/dev-mode">{t("nav.devMode")}</Link>
          <a href="https://github.com/VinihAugs/GenesisEcommerce">GitHub ↗</a>
        </div>
        <p>{t("demoNotice")}</p>
      </div>
    </footer>
  )
}
