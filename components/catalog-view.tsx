"use client"
import { useState, type ReactNode } from "react"
import { LayoutGrid, List } from "lucide-react"
import { useI18n } from "@/lib/i18n"
export function CatalogView({
  children,
  count,
  sort,
}: {
  children: ReactNode
  count: number
  sort: ReactNode
}) {
  const { t } = useI18n(),
    [list, toggle] = useState(false)
  return (
    <div className="catalog-body">
      <div
        className="catalog-bar"
        onChange={(event) => {
          if (event.target instanceof HTMLSelectElement) event.target.form?.requestSubmit()
        }}
      >
        <span>
          {t("results")} ({count})
        </span>
        {sort}
        <div className="view-choice">
          <button aria-label={t("grid")} aria-pressed={!list} onClick={() => toggle(false)}>
            <LayoutGrid size={17} />
          </button>
          <button aria-label={t("list")} aria-pressed={list} onClick={() => toggle(true)}>
            <List size={17} />
          </button>
        </div>
      </div>
      <div className={"product-grid " + (list ? "list" : "")}>{children}</div>
    </div>
  )
}
