"use client"

import { useI18n } from "@/lib/i18n"

type SectionHeaderProps = {
  titleKey: import("@/lib/i18n/translations").Key
  descKey: import("@/lib/i18n/translations").Key
  badge?: string
}

export function HomeSectionHeader({ titleKey, descKey, badge }: SectionHeaderProps) {
  const { t } = useI18n()

  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h2 className="text-3xl font-bold glow-text">{t(titleKey)}</h2>
        <p className="text-muted-foreground mt-1">{t(descKey)}</p>
      </div>
      {badge && (
        <div className="text-xs font-mono text-muted-foreground bg-muted px-3 py-1 rounded-full">{badge}</div>
      )}
    </div>
  )
}
