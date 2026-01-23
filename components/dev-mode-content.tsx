"use client"

import { useState } from "react"
import { ChevronRight } from "lucide-react"
import { useI18n, type Locale } from "@/lib/i18n"
import { devDocs, type DevDocCategory, type DevDoc } from "@/lib/dev-docs"

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="bg-background/80 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-border">
      <pre className="text-muted-foreground">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function TechTag({ tag }: { tag: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-primary/10 text-primary border border-primary/20">
      {tag}
    </span>
  )
}

function DocCard({ doc, locale }: { doc: DevDoc; locale: Locale }) {
  const { t } = useI18n()
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary/30 transition-colors">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 text-left flex items-center justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-foreground">{doc.title[locale]}</h4>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {doc.techTags.map((tag) => (
              <TechTag key={tag} tag={tag} />
            ))}
          </div>
        </div>
        <ChevronRight
          className={`h-5 w-5 text-muted-foreground transition-transform flex-shrink-0 ${isExpanded ? "rotate-90" : ""}`}
        />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
          <div>
            <h5 className="text-sm font-semibold text-primary mb-2">{t("devMode.challenge")}</h5>
            <p className="text-sm text-muted-foreground leading-relaxed">{doc.challenge[locale]}</p>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-primary mb-2">{t("devMode.solution")}</h5>
            <p className="text-sm text-muted-foreground leading-relaxed">{doc.solution[locale]}</p>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-accent mb-2">{t("devMode.tradeoffs")}</h5>
            <p className="text-sm text-muted-foreground leading-relaxed">{doc.tradeoffs[locale]}</p>
          </div>

          {doc.codeExample && <CodeBlock code={doc.codeExample} />}
        </div>
      )}
    </div>
  )
}

function CategorySection({ category, locale }: { category: DevDocCategory; locale: Locale }) {
  return (
    <div className="space-y-3">
      {category.docs.map((doc) => (
        <DocCard key={doc.id} doc={doc} locale={locale} />
      ))}
    </div>
  )
}

export function DevModeContent() {
  const { t, locale } = useI18n()
  const [activeTab, setActiveTab] = useState(devDocs[0].id)

  const activeCategory = devDocs.find((cat) => cat.id === activeTab) || devDocs[0]

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight glow-text">{t("devMode.title")}</h1>
        <p className="text-muted-foreground">{t("devMode.subtitle")}</p>
      </div>

      <div className="border-b border-border mb-6">
        <div className="flex overflow-x-auto gap-1 pb-2">
          {devDocs.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveTab(category.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                activeTab === category.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {category.title[locale]}
            </button>
          ))}
        </div>
      </div>

      <CategorySection category={activeCategory} locale={locale} />

      <div className="mt-10 border-t border-border pt-6">
        <p className="text-xs text-muted-foreground text-center">
          {locale === "en"
            ? "Written in first person to explain real technical decisions made in this project."
            : "Escrito em primeira pessoa para explicar decisões técnicas reais tomadas neste projeto."}
        </p>
      </div>
    </section>
  )
}


