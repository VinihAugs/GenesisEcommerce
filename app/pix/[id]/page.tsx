"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useI18n } from "@/lib/i18n"
import { money } from "@/lib/domain"
import { pix, type Decision } from "@/lib/orders"
import { Button } from "@/components/ui/button"
export default function Pix() {
  const { id } = useParams<{ id: string }>()
  const { t } = useI18n()
  const [data, set] = useState<Awaited<ReturnType<typeof pix>>>()
  const [busy, wait] = useState(false)
  const [error, fail] = useState(false)
  useEffect(() => {
    let live = true
    pix(id)
      .then((value) => {
        if (live) set(value)
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
    }
  }, [id])
  async function decide(choice?: Decision) {
    wait(true)
    fail(false)
    try {
      set(await pix(id, choice))
    } catch {
      fail(true)
    } finally {
      wait(false)
    }
  }
  return (
    <section className="max-w-md mx-auto py-16 px-5 text-center space-y-6">
      <p className="text-primary">{t("sim")}</p>
      <h1 className="font-bold text-3xl" aria-live="polite">
        {t(!data ? (error ? "failed" : "loading") : data.status === "pending" ? "choose" : data.status)}
      </h1>
      {data && data.status !== "expired" && <p className="text-3xl">{money(data.total, data.locale)}</p>}
      {error ? (
        <Button onClick={() => decide()}>{t("retry")}</Button>
      ) : data?.status === "pending" ? (
        <div className="grid gap-3">
          <Button size="lg" disabled={busy} onClick={() => decide("approved")}>
            {t("allow")}
          </Button>
          <Button size="lg" variant="outline" disabled={busy} onClick={() => decide("denied")}>
            {t("deny")}
          </Button>
        </div>
      ) : (
        data && (
          <>
            <p>{t("returnScreen")}</p>
            {data.code && (
              <div className="rounded-xl bg-card border p-5 space-y-3">
                <p>{t("relayHelp")}</p>
                <strong className="font-mono text-3xl tracking-widest text-primary">{data.code}</strong>
              </div>
            )}
          </>
        )
      )}
    </section>
  )
}
