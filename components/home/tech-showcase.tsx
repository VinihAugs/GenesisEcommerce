"use client"

import { Server, Zap, RefreshCw, Database } from "lucide-react"
import { useI18n } from "@/lib/i18n"

export function TechShowcase() {
  const { t } = useI18n()

  const features = [
    {
      icon: Server,
      titleKey: "tech.serverComponents",
      descKey: "tech.serverComponents.desc",
    },
    {
      icon: Zap,
      titleKey: "tech.suspense",
      descKey: "tech.suspense.desc",
    },
    {
      icon: RefreshCw,
      titleKey: "tech.serverActions",
      descKey: "tech.serverActions.desc",
    },
    {
      icon: Database,
      titleKey: "tech.latency",
      descKey: "tech.latency.desc",
    },
  ] as const

  return (
    <section className="border-y border-border bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div key={feature.titleKey} className="flex items-center gap-3 group">
              <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <feature.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">{t(feature.titleKey)}</h2>
                <p className="text-xs text-muted-foreground">{t(feature.descKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
