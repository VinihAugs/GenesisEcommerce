import type { Locale } from '@/lib/i18n/types'

export type Translations = {
  [key: string]: {
    en: string
    pt: string
  }
}

export const translations: Translations = {
  // Header
  "nav.home": { en: "Home", pt: "Início" },
  "nav.products": { en: "Products", pt: "Produtos" },
  "nav.about": { en: "Architecture", pt: "Arquitetura" },
  "nav.devMode": { en: "Dev Mode", pt: "Bastidores" },

  // Hero
  "hero.badge": { en: "React 19 + Next.js App Router Showcase", pt: "Demonstração React 19 + Next.js App Router" },
  "hero.title1": { en: "The Future of", pt: "O Futuro da" },
  "hero.title2": { en: "Technology", pt: "Tecnologia" },
  "hero.title3": { en: "Is Here", pt: "Está Aqui" },
  "hero.description": {
    en: "Experience the power of React Server Components, Suspense Streaming, and Server Actions. Watch as different sections load independently without blocking the entire page.",
    pt: "Experimente o poder de React Server Components, Suspense Streaming e Server Actions. Veja diferentes seções carregando independentemente sem bloquear a página inteira.",
  },
  "hero.cta.explore": { en: "Explore Products", pt: "Explorar Produtos" },
  "hero.cta.architecture": { en: "View Architecture", pt: "Ver Arquitetura" },

  // Tech Showcase
  "tech.serverComponents": { en: "Server Components", pt: "Server Components" },
  "tech.serverComponents.desc": {
    en: "Data fetched on the server, HTML streamed to client",
    pt: "Dados buscados no servidor, HTML transmitido ao cliente",
  },
  "tech.suspense": { en: "Suspense Streaming", pt: "Suspense Streaming" },
  "tech.suspense.desc": {
    en: "Progressive rendering with independent boundaries",
    pt: "Renderização progressiva com boundaries independentes",
  },
  "tech.serverActions": { en: "Server Actions", pt: "Server Actions" },
  "tech.serverActions.desc": { en: "Direct mutations without API routes", pt: "Mutações diretas sem rotas de API" },
  "tech.latency": { en: "Artificial Latency", pt: "Latência Artificial" },
  "tech.latency.desc": { en: "Intentional delays to showcase streaming", pt: "Delays intencionais para demonstrar streaming" },

  // Products
  "products.featured": { en: "Featured Products", pt: "Produtos em Destaque" },
  "products.featured.desc": { en: "Our most advanced technology", pt: "Nossa tecnologia mais avançada" },
  "products.categories": { en: "Browse Categories", pt: "Explorar Categorias" },
  "products.categories.desc": { en: "Explore our product lines", pt: "Explore nossas linhas de produtos" },
  "products.recommended": { en: "Recommended For You", pt: "Recomendados Para Você" },
  "products.recommended.desc": { en: "Based on your interests", pt: "Baseado nos seus interesses" },
  "products.all": { en: "All Products", pt: "Todos os Produtos" },
  "products.all.desc": { en: "Explore our complete catalog of futuristic technology", pt: "Explore nosso catálogo completo de tecnologia futurista" },
  "products.related": { en: "Related Products", pt: "Produtos Relacionados" },
  "products.related.desc": { en: "More from", pt: "Mais de" },
  "products.onlyLeft": { en: "Only {count} left", pt: "Apenas {count} restantes" },
  "products.reviews": { en: "reviews", pt: "avaliações" },
  "products.inStock": { en: "In Stock", pt: "Em Estoque" },
  "products.readyToShip": { en: "Ready to ship", pt: "Pronto para enviar" },

  // Product Features
  "product.warranty": { en: "2 Year Warranty", pt: "2 Anos de Garantia" },
  "product.warranty.desc": { en: "Full coverage", pt: "Cobertura total" },
  "product.shipping": { en: "Free Shipping", pt: "Frete Grátis" },
  "product.shipping.desc": { en: "2-3 business days", pt: "2-3 dias úteis" },
  "product.returns": { en: "30-Day Returns", pt: "Devolução em 30 Dias" },
  "product.returns.desc": { en: "No questions asked", pt: "Sem perguntas" },
  "product.freeShipping": { en: "Free shipping on orders over $500", pt: "Frete grátis para pedidos acima de $500" },

  // Cart
  "cart.title": { en: "Shopping Cart", pt: "Carrinho de compras" },
  "cart.empty": { en: "Your cart is empty", pt: "Seu carrinho está vazio" },
  "cart.empty.desc": {
    en: "Looks like you haven't added any futuristic tech to your cart yet. Go explore our products and add some to see the Server Actions in action!",
    pt: "Parece que você ainda não adicionou nenhuma tecnologia futurista ao seu carrinho. Explore nossos produtos e adicione alguns para ver as Server Actions em ação!",
  },
  "cart.continue": { en: "Continue Shopping", pt: "Continuar Comprando" },
  "cart.clear": { en: "Clear Cart", pt: "Limpar carrinho" },
  "cart.items": { en: "{count} item(s) in your cart", pt: "{count} item(ns) no seu carrinho" },
  "cart.subtotal": { en: "Subtotal", pt: "Subtotal" },
  "cart.shipping": { en: "Shipping", pt: "Frete" },
  "cart.free": { en: "Free", pt: "Grátis" },
  "cart.tax": { en: "Tax", pt: "Impostos" },
  "cart.total": { en: "Total", pt: "Total" },
  "cart.checkout": { en: "Checkout", pt: "Finalizar Compra" },
  "cart.demo": { en: "This is a demo. No actual purchase will be made.", pt: "Isto é uma demo. Nenhuma compra real será realizada." },
  "cart.techNote": {
    en: "Cart state managed client-side via React Context. In production, this would sync with a database via Server Actions.",
    pt: "Estado do carrinho gerenciado no cliente via React Context. Em produção, isso sincronizaria com um banco de dados via Server Actions.",
  },

  // Buttons
  "btn.addToCart": { en: "Add to Cart", pt: "Adicionar ao carrinho" },
  "btn.adding": { en: "Adding...", pt: "Adicionando..." },
  "btn.backToHome": { en: "Back to Home", pt: "Voltar ao Início" },

  // Footer
  "footer.description": {
    en: "A technical showcase demonstrating modern React architecture with RSC, Suspense, and Server Actions.",
    pt: "Uma demonstração técnica de arquitetura moderna React com RSC, Suspense e Server Actions.",
  },
  "footer.architecture": { en: "Architecture", pt: "Arquitetura" },
  "footer.stack": { en: "Stack", pt: "Stack" },
  "footer.links": { en: "Links", pt: "Links" },
  "footer.disclaimer": { en: "Built to showcase modern React patterns. Not a real store.", pt: "Construído para demonstrar padrões modernos de React. Não é uma loja real." },

  // About Page
  "about.badge": { en: "Technical Architecture Deep Dive", pt: "Mergulho Profundo na Arquitetura Técnica" },
  "about.title1": { en: "How This", pt: "Como Este" },
  "about.title2": { en: "Showcase Works", pt: "Showcase Funciona" },
  "about.description": {
    en: "This isn't a real e-commerce store. It's a technical demonstration of modern React architecture patterns using Next.js App Router, React 19, and cutting-edge streaming capabilities.",
    pt: "Isto não é uma loja de e-commerce real. É uma demonstração técnica de padrões modernos de arquitetura React usando Next.js App Router, React 19 e capacidades de streaming de ponta.",
  },
  "about.cta.title": { en: "Ready to See It in Action?", pt: "Pronto para Ver em Ação?" },
  "about.cta.description": {
    en: "Go back to the homepage and watch the streaming in action. Each section loads independently - you'll see the skeletons being replaced by real content as each data fetch completes.",
    pt: "Volte à página inicial e veja o streaming em ação. Cada seção carrega independentemente - você verá os skeletons sendo substituídos pelo conteúdo real conforme cada busca de dados é concluída.",
  },
  "about.cta.button": { en: "View Homepage Demo", pt: "Ver Demo da Homepage" },

  // Dev Mode
  "devMode.title": { en: "Behind the Scenes", pt: "Bastidores" },
  "devMode.subtitle": {
    en: "Technical decisions and trade-offs explained",
    pt: "Decisões técnicas e trade-offs explicados",
  },
  "devMode.tab.architecture": { en: "Architecture", pt: "Arquitetura" },
  "devMode.tab.state": { en: "State Management", pt: "Gerenciamento de Estado" },
  "devMode.tab.ui": { en: "UI Challenges", pt: "Desafios de UI" },
  "devMode.tab.performance": { en: "Performance", pt: "Performance" },
  "devMode.challenge": { en: "The Challenge", pt: "O Desafio" },
  "devMode.solution": { en: "The Solution", pt: "A Solução" },
  "devMode.tradeoffs": { en: "Trade-offs (The Secret Sauce)", pt: "Trade-offs (O Pulo do Gato)" },
}

export function getTranslation(locale: Locale, key: string) {
  return translations[key]?.[locale] ?? translations[key]?.en ?? key
}


