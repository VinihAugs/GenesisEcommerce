"use client"
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import { useI18n } from "@/lib/i18n"
import { money } from "@/lib/domain"
import { pix, type Decision } from "@/lib/orders"
import { Button } from "@/components/ui/button"
export default function Pix() {
  const { id } = useParams<{ id: string }>()
  return <Payment key={id} id={id} />
}
function Payment({ id }: { id: string }) {
  const { t } = useI18n()
  const [data, set] = useState<Awaited<ReturnType<typeof pix>>>()
  const [busy, wait] = useState(false)
  const [error, fail] = useState(false)
  const action = useRef<AbortController | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    let live = true
    pix(id, undefined, undefined, controller.signal)
      .then((value) => {
        if (live) set(value)
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
      controller.abort()
      action.current?.abort()
    }
  }, [id])
  async function decide(choice?: Decision) {
    action.current?.abort()
    const controller = new AbortController()
    action.current = controller
    wait(true)
    fail(false)
    try {
      const response = await pix(id, choice, undefined, controller.signal)
      if (!controller.signal.aborted) set(response)
    } catch {
      if (!controller.signal.aborted) fail(true)
    } finally {
      if (!controller.signal.aborted) wait(false)
    }
  }
  return (
    <section className="max-w-md mx-auto py-10 px-5 text-center space-y-6">
      <p className="text-primary">{t("sim")}</p>
      <p className="text-sm text-muted-foreground">#{id.slice(0, 8)}</p>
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
                <strong aria-live="polite" className="font-mono text-3xl tracking-widest text-primary">
                  {data.code}
                </strong>
              </div>
            )}
          </>
        )
      )}
    </section>
  )
}
