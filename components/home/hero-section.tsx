"use client"
import Link from "next/link"
import Image from "next/image"
import { ShoppingCart, ArrowUpRight, Layers, QrCode, PackageCheck } from "lucide-react"
import { useI18n } from "@/lib/i18n"
export function HeroSection() {
  const { t } = useI18n()
  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <span className="stamp">{t("collection")}</span>
            <h1>
              {t("leadOne")}
              <br />
              <span>{t("leadTwo")}</span>
            </h1>
            <p>{t("intro")}</p>
            <div className="actions">
              <Link className="buy" href="/products">
                <ShoppingCart size={18} />
                {t("hero.cta.explore")}
              </Link>
              <Link className="quiet" href="#categories">
                {t("groups")}
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <Link href="/products?category=computing" className="hero-art" aria-label={t("computing")}>
            <Image
              src="/quantum-computing-processor-futuristic.jpg"
              alt=""
              fill
              preload
              sizes="(max-width: 720px) 95vw, 720px"
            />
          </Link>
        </div>
      </section>
      <div className="shell assurances">
        <Link href="/products">
          <Layers />
          <span>
            {t("products.all")}
            <small>{t("stockHint")}</small>
          </span>
        </Link>
        <Link href="/cart">
          <QrCode />
          <span>
            {t("pixLabel")}
            <small>{t("pixHint")}</small>
          </span>
        </Link>
        <Link href="/orders">
          <PackageCheck />
          <span>
            {t("orders")}
            <small>{t("orderHint")}</small>
          </span>
        </Link>
      </div>
    </>
  )
}
