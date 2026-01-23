import type { DevDocCategory } from "@/lib/dev-docs/types"

export const architectureDocs: DevDocCategory = {
  id: "architecture",
  title: { en: "Architecture", pt: "Arquitetura" },
  docs: [
    {
      id: "rsc",
      title: {
        en: "React Server Components (RSC)",
        pt: "React Server Components (RSC)",
      },
      challenge: {
        en: "I needed to demonstrate that modern React doesn't require sending JavaScript to the client just to fetch data. The traditional SPA model sends empty HTML + heavy JS bundles, then fetches data client-side.",
        pt: "Eu precisava demonstrar que o React moderno não requer enviar JavaScript ao cliente apenas para buscar dados. O modelo SPA tradicional envia HTML vazio + bundles JS pesados, depois busca dados no cliente.",
      },
      solution: {
        en: "All product listing components (FeaturedProducts, RecommendedProducts, CategoriesSection) are Server Components by default. They fetch data directly on the server and stream the rendered HTML to the client. Zero client-side JS for data fetching.",
        pt: "Todos os componentes de listagem de produtos (FeaturedProducts, RecommendedProducts, CategoriesSection) são Server Components por padrão. Eles buscam dados diretamente no servidor e transmitem o HTML renderizado para o cliente. Zero JS no cliente para busca de dados.",
      },
      tradeoffs: {
        en: "I chose RSC over traditional getServerSideProps because RSC allows component-level data fetching with automatic deduplication. The trade-off is that these components can't use hooks like useState or useEffect - but that's actually a benefit here since they're purely presentational.",
        pt: "Escolhi RSC em vez do tradicional getServerSideProps porque RSC permite busca de dados a nível de componente com deduplicação automática. O trade-off é que esses componentes não podem usar hooks como useState ou useEffect - mas isso é um benefício aqui já que são puramente de apresentação.",
      },
      codeExample: `// This runs entirely on the server - no client JS!
async function FeaturedProducts() {
  const products = await getFeaturedProducts()
  return <ProductGrid products={products} />
}`,
      techTags: ["RSC", "Next.js 15", "Streaming"],
    },
    {
      id: "suspense-boundaries",
      title: {
        en: "Independent Suspense Boundaries",
        pt: "Suspense Boundaries Independentes",
      },
      challenge: {
        en: "The classic problem: one slow database query blocks the entire page from rendering. Users see a blank screen for 3 seconds while waiting for ALL data to load.",
        pt: "O problema clássico: uma query lenta no banco bloqueia a página inteira de renderizar. Usuários veem uma tela em branco por 3 segundos enquanto esperam TODOS os dados carregarem.",
      },
      solution: {
        en: "I wrapped each data-dependent section in its own <Suspense> boundary with a custom skeleton. The page structure (header, hero, footer) loads instantly, then each section streams in independently. A 3-second query doesn't block a 1-second query.",
        pt: "Envolvi cada seção dependente de dados em seu próprio <Suspense> boundary com um skeleton customizado. A estrutura da página (header, hero, footer) carrega instantaneamente, depois cada seção é transmitida independentemente. Uma query de 3 segundos não bloqueia uma query de 1 segundo.",
      },
      tradeoffs: {
        en: "I could have used a single Suspense boundary for the entire page - simpler code but worse UX. The multiple boundaries approach requires more thought about loading states but delivers a progressively-loading experience that feels much faster.",
        pt: "Eu poderia ter usado um único Suspense boundary para a página inteira - código mais simples, mas UX pior. A abordagem de múltiplos boundaries requer mais pensamento sobre estados de loading, mas entrega uma experiência de carregamento progressivo que parece muito mais rápida.",
      },
      codeExample: `// Each section has its own boundary
<Suspense fallback={<ProductsSkeleton />}>
  <FeaturedProducts /> {/* 2s */}
</Suspense>

<Suspense fallback={<CategoriesSkeleton />}>
  <Categories /> {/* 1.5s */}
</Suspense>`,
      techTags: ["Suspense", "Streaming SSR", "UX"],
    },
    {
      id: "artificial-latency",
      title: {
        en: "Artificial Latency for Demo",
        pt: "Latência Artificial para Demo",
      },
      challenge: {
        en: "How do you showcase streaming capabilities when local development is too fast? Mock data returns instantly, which defeats the purpose of demonstrating progressive loading.",
        pt: "Como demonstrar capacidades de streaming quando o desenvolvimento local é muito rápido? Dados mock retornam instantaneamente, o que derrota o propósito de demonstrar carregamento progressivo.",
      },
      solution: {
        en: "I added intentional delay() calls in the data fetching functions: 2s for featured products, 1.5s for categories, 3s for recommendations. This simulates real-world scenarios where different APIs/queries have different response times.",
        pt: "Adicionei chamadas delay() intencionais nas funções de busca de dados: 2s para produtos em destaque, 1.5s para categorias, 3s para recomendações. Isso simula cenários reais onde diferentes APIs/queries têm tempos de resposta diferentes.",
      },
      tradeoffs: {
        en: "In production, I'd remove these delays and let real network latency demonstrate the pattern. The artificial delays are purely educational - they make the streaming visually obvious. In a real app, you'd see similar behavior with actual database queries.",
        pt: "Em produção, eu removeria esses delays e deixaria a latência real de rede demonstrar o padrão. Os delays artificiais são puramente educacionais - eles tornam o streaming visualmente óbvio. Em um app real, você veria comportamento similar com queries reais de banco.",
      },
      codeExample: `async function getFeaturedProducts() {
  await delay(2000) // Intentional for demo
  return products.filter(p => p.featured)
}`,
      techTags: ["Demo Pattern", "DX"],
    },
  ],
}


