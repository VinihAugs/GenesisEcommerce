import type { DevDocCategory } from "./types"
export const stateDocs: DevDocCategory = {
  id: "state",
  title: { en: "State", pt: "Estado" },
  docs: [
    {
      id: "state",
      title: { en: "Cart ownership", pt: "Estado do carrinho" },
      challenge: {
        en: "How can the cart ignore client prices?",
        pt: "Como evitar preços enviados pelo cliente?",
      },
      solution: {
        en: "The action looks up the ID and returns the catalog product. Context merges repeated IDs with functional updates.",
        pt: "A ação busca o ID e retorna o produto do catálogo. O Context agrupa IDs repetidos usando atualizações funcionais.",
      },
      tradeoffs: {
        en: "The round trip demonstrates server validation. The tab restores quantities from IDs. Favorites stay in memory.",
        pt: "A requisição demonstra validação no servidor. A aba restaura quantidades pelos IDs. Favoritos ficam em memória.",
      },
      codeExample: "set(prev => add(prev, product))",
      techTags: ["Server Actions"],
    },
    {
      id: "pix-session",
      title: { en: "One checkout, two devices", pt: "Uma compra, dois aparelhos" },
      challenge: {
        en: "The QR and the checkout can reach different servers.",
        pt: "O QR e o checkout podem chegar a servidores diferentes.",
      },
      solution: {
        en: "A server-side HMAC binds the portable link to its amount, price list and deadline. With Redis, one atomic operation records the first choice while preserving expiry.",
        pt: "Uma assinatura HMAC no servidor vincula o link portátil ao valor, à tabela de preços e ao prazo. Com Redis, uma operação atômica registra a primeira escolha sem renovar o prazo.",
      },
      tradeoffs: {
        en: "Without shared storage the choice is local. The phone can show a demo code to relay it. There is no financial authentication or receipt.",
        pt: "Sem armazenamento compartilhado a decisão é local. O celular pode mostrar um código de simulação para comunicá-la. Não há autenticação financeira ou comprovante.",
      },
      techTags: ["HMAC", "Redis", "TTL"],
    },
  ],
}
