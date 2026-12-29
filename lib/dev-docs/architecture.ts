import type { DevDocCategory } from "./types"
export const architectureDocs: DevDocCategory = {
  id: "architecture",
  title: { en: "Rendering", pt: "Renderização" },
  docs: [
    {
      id: "architecture",
      title: { en: "Separate slow sections", pt: "Seções independentes" },
      challenge: {
        en: "How can one section load before another?",
        pt: "Como exibir uma seção enquanto outra carrega?",
      },
      solution: {
        en: "Home wraps each async section in Suspense. Set DEMO_LATENCY=1 in development to see the skeletons.",
        pt: "A home envolve cada seção assíncrona em Suspense. Use DEMO_LATENCY=1 em desenvolvimento para observar os skeletons.",
      },
      tradeoffs: {
        en: "Local arrays normally resolve too quickly for a visible fallback.",
        pt: "Os arrays locais normalmente resolvem rápido demais para mostrar a espera.",
      },
      codeExample: "<Suspense fallback={<ProductsSkeleton count={3} />}><FeaturedProducts /></Suspense>",
      techTags: ["Suspense"],
    },
  ],
}
