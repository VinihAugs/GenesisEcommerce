import type { DevDocCategory } from "./types"
export const performanceDocs: DevDocCategory = {
  id: "performance",
  title: { en: "Performance", pt: "Desempenho" },
  docs: [
    {
      id: "performance",
      title: { en: "Product metadata", pt: "Metadados do produto" },
      challenge: {
        en: "Metadata and detail both need the same product.",
        pt: "Os metadados e a página precisam do mesmo produto.",
      },
      solution: {
        en: "React cache shares the lookup during one server request.",
        pt: "O cache do React compartilha a consulta durante uma requisição.",
      },
      tradeoffs: {
        en: "Subsequent requests repeat this small local lookup.",
        pt: "Outras requisições repetem essa pequena busca local.",
      },
      codeExample: "const lookup = cache(getProductById)",
      techTags: ["React cache"],
    },
  ],
}
