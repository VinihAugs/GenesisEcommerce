"use client"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useI18n()
  return (
    <section className="text-center py-24">
      <h1 role="alert">{t("failed")}</h1>
      <Button onClick={reset}>{t("retry")}</Button>
    </section>
  )
}
