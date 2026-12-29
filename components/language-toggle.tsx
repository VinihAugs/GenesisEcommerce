"use client"

import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"

export function LanguageToggle() {
  const { locale, setLocale } = useI18n()

  return (
    <Button
      aria-label={locale === "en" ? "EN — Português" : "PT — English"}
      variant="ghost"
      size="sm"
      onClick={() => setLocale(locale === "en" ? "pt" : "en")}
      className="gap-1.5 text-muted-foreground hover:text-foreground"
    >
      <Globe className="h-4 w-4" />
      <span className="text-xs font-medium uppercase">{locale === "en" ? "EN" : "PT"}</span>
    </Button>
  )
}
