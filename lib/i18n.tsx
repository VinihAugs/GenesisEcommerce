"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import type { Locale } from "@/lib/i18n/types"

import { useRouter } from "next/navigation"
import { money } from "./domain"
import { type Key, translations } from "@/lib/i18n/translations"
export type { Locale } from "@/lib/i18n/types"

type I18nContextType = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: Key, params?: Record<string, string | number>) => string
  formatPrice: (priceUSD: number, priceBRL: number) => string
  getLocalizedText: (content: { en: string; pt: string }) => string
}

const I18nContext = createContext<I18nContextType | null>(null)

export function I18nProvider({ children, initial }: { children: ReactNode; initial: Locale }) {
  const [locale, update] = useState(initial)
  const router = useRouter()
  function setLocale(next: Locale) {
    update(next)
    document.documentElement.lang = next === "pt" ? "pt-BR" : "en"
    try {
      document.cookie = "language=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax"
      if (document.cookie.includes("language=" + next)) router.refresh()
    } catch {
      /* Keep the in-memory preference when cookies are blocked. */
    }
  }

  const t = useCallback(
    (key: Key, params?: Record<string, string | number>) => {
      const translation = translations[key]
      if (!translation) return key

      let text = translation[locale] || translation.en || key

      if (params) {
        Object.entries(params).forEach(([paramKey, value]) => {
          text = text.replace(`{${paramKey}}`, String(value))
        })
      }

      return text
    },
    [locale],
  )

  const formatPrice = useCallback(
    (priceUSD: number, priceBRL: number) => {
      return money(locale === "pt" ? priceBRL : priceUSD, locale)
    },
    [locale],
  )

  const getLocalizedText = useCallback(
    (content: { en: string; pt: string }) => {
      return content[locale] || content.en
    },
    [locale],
  )

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, formatPrice, getLocalizedText }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider")
  }
  return context
}
