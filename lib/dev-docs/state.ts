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
        en: "The round trip demonstrates server validation. Refresh clears cart and favorites.",
        pt: "A requisição demonstra validação no servidor. Recarregar limpa carrinho e favoritos.",
      },
      codeExample: "set(prev => add(prev, product))",
      techTags: ["Server Actions"],
    },
  ],
}
