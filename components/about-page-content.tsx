"use client"

import { Code, Server, Zap, Database, RefreshCw, Clock, Layers, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"

export function AboutPageContent() {
  const { t, locale } = useI18n()

  const architectureFeatures = [
    {
      icon: Server,
      title: {
        en: "React Server Components (RSC)",
        pt: "React Server Components (RSC)",
      },
      description: {
        en: "Components render on the server, fetching data directly without client-side JavaScript. The HTML is streamed to the browser progressively.",
        pt: "Componentes renderizam no servidor, buscando dados diretamente sem JavaScript client-side. O HTML é transmitido progressivamente para o navegador.",
      },
      code: `// This component runs entirely on the server
async function FeaturedProducts() {
  const products = await db.query('SELECT * FROM products')
  return <ProductGrid products={products} />
}`,
    },
    {
      icon: Layers,
      title: {
        en: "Suspense Boundaries",
        pt: "Suspense Boundaries",
      },
      description: {
        en: "Each section is wrapped in <Suspense>, allowing independent loading. Slow queries don't block fast ones - the page streams progressively.",
        pt: "Cada seção é envolvida em <Suspense>, permitindo carregamento independente. Queries lentas não bloqueiam as rápidas - a página é transmitida progressivamente.",
      },
      code: `<Suspense fallback={<Skeleton />}>
  <FeaturedProducts /> {/* 2s delay */}
</Suspense>
<Suspense fallback={<Skeleton />}>
  <Categories /> {/* 1.5s delay */}
</Suspense>`,
    },
    {
      icon: Zap,
      title: {
        en: "Server Actions",
        pt: "Server Actions",
      },
      description: {
        en: "Mutations happen directly via server functions, no API routes needed. The form submits to a server function that runs on the backend.",
        pt: "Mutações acontecem diretamente via funções do servidor, sem necessidade de rotas de API. O formulário submete para uma função que roda no backend.",
      },
      code: `'use server'
async function addToCart(productId: string) {
  await db.insert('cart_items', { productId })
  revalidatePath('/')
}`,
    },
    {
      icon: RefreshCw,
      title: {
        en: "useFormStatus Hook",
        pt: "useFormStatus Hook",
      },
      description: {
        en: "Native React hook that tracks form submission state. No manual useState for loading - the framework handles it automatically.",
        pt: "Hook nativo do React que rastreia estado de submissão de formulário. Sem useState manual para loading - o framework cuida automaticamente.",
      },
      code: `function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button disabled={pending}>
      {pending ? 'Adding...' : 'Add to Cart'}
    </button>
  )
}`,
    },
    {
      icon: Clock,
      title: {
        en: "Artificial Latency",
        pt: "Latência Artificial",
      },
      description: {
        en: "We intentionally add 1.5-3 second delays to database queries to demonstrate streaming. In production, this would be real network latency.",
        pt: "Adicionamos intencionalmente delays de 1.5-3 segundos nas queries para demonstrar streaming. Em produção, seria latência real de rede.",
      },
      code: `async function getFeaturedProducts() {
  await delay(2000) // Intentional delay
  return db.query('SELECT * FROM products')
}`,
    },
    {
      icon: Database,
      title: {
        en: "Aggressive Caching",
        pt: "Cache Agressivo",
      },
      description: {
        en: "App Router caches rendered routes. After first visit, navigation between pages is instant - the framework serves from cache.",
        pt: "App Router cacheia rotas renderizadas. Após a primeira visita, navegação entre páginas é instantânea - o framework serve do cache.",
      },
      code: `// Next.js automatically caches:
// - Static routes
// - Dynamic routes after first visit
// - API responses with proper headers`,
    },
  ]

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-16 space-y-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-sm text-primary">
            <Code className="h-4 w-4" />
            {t("about.badge")}
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="glow-text">{t("about.title1")}</span>
            <br />
            <span className="text-primary">{t("about.title2")}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground text-pretty">{t("about.description")}</p>
        </div>

        {/* Architecture Features */}
        <div className="space-y-8">
          {architectureFeatures.map((feature, index) => (
            <div
              key={feature.title.en}
              className="group bg-card rounded-2xl border border-border p-6 hover:border-primary/50 transition-all"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono text-muted-foreground">0{index + 1}</span>
                      <h2 className="text-xl font-bold">{feature.title[locale]}</h2>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{feature.description[locale]}</p>
                </div>

                <div className="bg-muted/50 rounded-xl p-4 font-mono text-sm overflow-x-auto">
                  <pre className="text-muted-foreground">
                    <code>{feature.code}</code>
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <div className="bg-card rounded-2xl border border-border p-8 space-y-6">
            <h2 className="text-2xl font-bold">{t("about.cta.title")}</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">{t("about.cta.description")}</p>
            <Link href="/">
              <Button size="lg" className="glow-border group">
                {t("about.cta.button")}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
