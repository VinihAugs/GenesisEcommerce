import type { DevDocCategory } from "@/lib/dev-docs/types"

export const performanceDocs: DevDocCategory = {
  id: "performance",
  title: { en: "Performance", pt: "Performance" },
  docs: [
    {
      id: "app-router-cache",
      title: {
        en: "App Router Aggressive Caching",
        pt: "Cache Agressivo do App Router",
      },
      challenge: {
        en: "Users expect instant navigation in modern apps. Full page reloads feel slow even if the server is fast. SPA-like navigation is the expectation.",
        pt: "Usuários esperam navegação instantânea em apps modernos. Recarregamentos de página completos parecem lentos mesmo se o servidor for rápido. Navegação tipo SPA é a expectativa.",
      },
      solution: {
        en: "Next.js App Router automatically caches rendered routes in the client-side Router Cache. After visiting the homepage, going to a product and back is instant - no server round trip. The cache is invalidated on navigation or after 30 seconds.",
        pt: "O Next.js App Router automaticamente cacheia rotas renderizadas no Router Cache client-side. Após visitar a homepage, ir para um produto e voltar é instantâneo - sem round trip ao servidor. O cache é invalidado na navegação ou após 30 segundos.",
      },
      tradeoffs: {
        en: "The aggressive caching can show stale data in dynamic apps. Next.js provides revalidatePath() and revalidateTag() for manual invalidation. For this demo, the trade-off is acceptable because product data doesn't change. In a real app, I'd set up proper revalidation strategies.",
        pt: "O cache agressivo pode mostrar dados desatualizados em apps dinâmicos. Next.js fornece revalidatePath() e revalidateTag() para invalidação manual. Para esta demo, o trade-off é aceitável porque dados de produtos não mudam. Em um app real, eu configuraria estratégias adequadas de revalidação.",
      },
      codeExample: `// Cache invalidation after mutation
'use server'
async function addToCart(productId: string) {
  await db.insert(...)
  revalidatePath('/cart')
}`,
      techTags: ["Caching", "Router Cache", "revalidatePath"],
    },
    {
      id: "image-optimization",
      title: {
        en: "Next.js Image Optimization",
        pt: "Otimização de Imagens Next.js",
      },
      challenge: {
        en: "Product images can be huge. Serving unoptimized images kills Core Web Vitals (LCP). Manual optimization is tedious and error-prone.",
        pt: "Imagens de produtos podem ser enormes. Servir imagens não otimizadas mata Core Web Vitals (LCP). Otimização manual é tediosa e propensa a erros.",
      },
      solution: {
        en: "next/image component handles everything: automatic WebP/AVIF conversion, responsive sizes, lazy loading, blur placeholders. I just specify fill={true} for fluid images and let Next.js optimize on-demand.",
        pt: "O componente next/image cuida de tudo: conversão automática WebP/AVIF, tamanhos responsivos, lazy loading, placeholders blur. Eu apenas especifico fill={true} para imagens fluidas e deixo o Next.js otimizar sob demanda.",
      },
      tradeoffs: {
        en: "Using fill requires the parent to have position: relative and defined dimensions. It's more code than a simple <img>, but the performance benefits are massive. For this demo, I used generated images - in production you'd use a CDN like Vercel's Image Optimization.",
        pt: "Usar fill requer que o pai tenha position: relative e dimensões definidas. É mais código que uma simples <img>, mas os benefícios de performance são massivos. Para esta demo, usei imagens geradas - em produção você usaria um CDN como o Image Optimization da Vercel.",
      },
      codeExample: `<div className="relative aspect-square">
  <Image
    src={product.image}
    alt={product.name}
    fill
    className="object-cover"
  />
</div>`,
      techTags: ["next/image", "WebP", "LCP"],
    },
    {
      id: "bundle-size",
      title: {
        en: "Zero Client JS for Data Fetching",
        pt: "Zero JS no Cliente para Busca de Dados",
      },
      challenge: {
        en: "Traditional React apps ship useEffect + fetch + state management code to the client just to display data. This bloats bundles and slows down Time to Interactive.",
        pt: "Apps React tradicionais enviam código de useEffect + fetch + gerenciamento de estado ao cliente apenas para exibir dados. Isso infla bundles e atrasa Time to Interactive.",
      },
      solution: {
        en: "Server Components don't ship to the client bundle at all. The product grid is 0KB of client JS. Only interactive components (AddToCartButton, FavoriteButton) are Client Components. The ratio is roughly 80% Server / 20% Client.",
        pt: "Server Components não são enviados ao bundle do cliente de forma alguma. A grade de produtos é 0KB de JS no cliente. Apenas componentes interativos (AddToCartButton, FavoriteButton) são Client Components. A proporção é aproximadamente 80% Server / 20% Client.",
      },
      tradeoffs: {
        en: "The mental model shift is real - you have to think about which components need interactivity. But the payoff is huge: smaller bundles, faster loads, and the server handles the heavy lifting. I marked components with 'use client' only when they truly needed browser APIs or hooks.",
        pt: "A mudança de modelo mental é real - você tem que pensar sobre quais componentes precisam de interatividade. Mas o retorno é enorme: bundles menores, carregamentos mais rápidos, e o servidor faz o trabalho pesado. Marquei componentes com 'use client' apenas quando eles realmente precisavam de APIs do browser ou hooks.",
      },
      codeExample: `// Server Component - 0KB client JS
async function ProductList() {
  const products = await getProducts()
  return products.map(p => (
    <ProductCard product={p} />
  ))
}`,
      techTags: ["Bundle Size", "RSC", "Performance"],
    },
  ],
}


