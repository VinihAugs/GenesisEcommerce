import type { DevDocCategory } from "./types"
export const uiDocs: DevDocCategory = {
  id: "ui",
  title: { en: "Interface", pt: "Interface" },
  docs: [
    {
      id: "ui",
      title: { en: "Locale and price", pt: "Idioma e preço" },
      challenge: { en: "Does switching languages convert a price?", pt: "Trocar o idioma converte o preço?" },
      solution: {
        en: "Each product has USD and BRL lists in cents. The selected language chooses a list and locale for display.",
        pt: "Cada produto tem preços em USD e BRL em centavos. O idioma escolhe a tabela e o formato de exibição.",
      },
      tradeoffs: {
        en: "Reading preferences on the server makes rendering dynamic.",
        pt: "Ler preferências no servidor torna a renderização dinâmica.",
      },
      codeExample: 'money(locale === "pt" ? priceBRL : price, locale)',
      techTags: ["Intl.NumberFormat"],
    },
  ],
}
