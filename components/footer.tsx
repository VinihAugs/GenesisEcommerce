"use client"

import { Zap, Github, Twitter, Linkedin } from "lucide-react"
import { useI18n } from "@/lib/i18n"

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" />
              <span className="font-bold glow-text">
                Gene<span className="text-primary">S</span>iS
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{t("footer.description")}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-primary">{t("footer.architecture")}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>React Server Components</li>
              <li>Suspense Streaming</li>
              <li>Server Actions</li>
              <li>App Router Cache</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-primary">{t("footer.stack")}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Next.js 15</li>
              <li>React 19</li>
              <li>TypeScript</li>
              <li>Tailwind CSS</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-primary">{t("footer.links")}</h3>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>{t("footer.disclaimer")}</p>
        </div>
      </div>
    </footer>
  )
}
