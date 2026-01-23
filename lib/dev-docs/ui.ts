import type { DevDocCategory } from "@/lib/dev-docs/types"

export const uiDocs: DevDocCategory = {
  id: "ui",
  title: { en: "UI Challenges", pt: "Desafios de UI" },
  docs: [
    {
      id: "skeleton-design",
      title: {
        en: "Skeleton Loading Design",
        pt: "Design de Skeleton Loading",
      },
      challenge: {
        en: "Skeleton loaders can feel jarring if they don't match the final content's dimensions. Users notice layout shifts. Generic skeletons feel like placeholder bugs rather than intentional loading states.",
        pt: "Skeleton loaders podem parecer abruptos se não combinarem com as dimensões do conteúdo final. Usuários percebem mudanças de layout. Skeletons genéricos parecem bugs de placeholder em vez de estados de loading intencionais.",
      },
      solution: {
        en: "Custom skeletons that exactly match the card layouts: same height, same spacing, same structure. The animated pulse effect uses the primary color at low opacity to feel integrated with the design system. Zero layout shift when content loads.",
        pt: "Skeletons customizados que combinam exatamente com os layouts dos cards: mesma altura, mesmo espaçamento, mesma estrutura. O efeito de pulse animado usa a cor primária em baixa opacidade para parecer integrado ao design system. Zero mudança de layout quando o conteúdo carrega.",
      },
      tradeoffs: {
        en: "Creating custom skeletons for each component type is more work than using a generic shimmer. But the polish is worth it - users perceive the app as faster because the transition is smooth. I prioritized perceived performance over development speed.",
        pt: "Criar skeletons customizados para cada tipo de componente é mais trabalho do que usar um shimmer genérico. Mas o polimento vale a pena - usuários percebem o app como mais rápido porque a transição é suave. Priorizei performance percebida sobre velocidade de desenvolvimento.",
      },
      codeExample: `// Skeleton matches exact card structure
<div className="bg-card rounded-xl border">
  <div className="aspect-[4/3] skeleton" />
  <div className="p-4 space-y-3">
    <div className="h-4 w-20 skeleton" />
    <div className="h-6 w-3/4 skeleton" />
  </div>
</div>`,
      techTags: ["Skeleton UI", "CSS Animation", "UX"],
    },
    {
      id: "glow-effects",
      title: {
        en: "Futuristic Glow Effects",
        pt: "Efeitos de Glow Futuristas",
      },
      challenge: {
        en: "Creating a 'futuristic tech' aesthetic without looking cheesy or overwhelming. Glow effects can easily become distracting or hurt readability. The line between 'cool' and 'gaudy' is thin.",
        pt: "Criar uma estética 'tech futurista' sem parecer cafona ou exagerada. Efeitos de glow podem facilmente se tornar distrações ou prejudicar a legibilidade. A linha entre 'legal' e 'brega' é fina.",
      },
      solution: {
        en: "Subtle cyan (#0ea5e9) and magenta (#d946ef) accents on dark backgrounds. Glow effects using CSS box-shadow with the primary color at low opacity. The 'glow-text' class uses text-shadow only on hover. Less is more.",
        pt: "Acentos sutis de ciano (#0ea5e9) e magenta (#d946ef) em fundos escuros. Efeitos de glow usando CSS box-shadow com a cor primária em baixa opacidade. A classe 'glow-text' usa text-shadow apenas no hover. Menos é mais.",
      },
      tradeoffs: {
        en: "I could have gone full cyberpunk with animated neon borders everywhere. Instead, I reserved glow effects for interactive elements and the logo. The restraint makes the glows feel special rather than overwhelming. Accessibility was also a factor - high contrast text remains readable.",
        pt: "Eu poderia ter ido full cyberpunk com bordas neon animadas em todo lugar. Em vez disso, reservei efeitos de glow para elementos interativos e o logo. A contenção faz os glows parecerem especiais em vez de overwhelming. Acessibilidade também foi um fator - texto de alto contraste permanece legível.",
      },
      codeExample: `.glow-text {
  text-shadow: 0 0 20px hsl(var(--primary) / 0.5);
}
.glow-border {
  box-shadow: 0 0 20px hsl(var(--primary) / 0.3);
}`,
      techTags: ["CSS", "Design System", "Dark Mode"],
    },
    {
      id: "bilingual",
      title: {
        en: "Bilingual Support (EN/PT)",
        pt: "Suporte Bilíngue (EN/PT)",
      },
      challenge: {
        en: "Adding internationalization without overcomplicating the codebase. Full i18n libraries (next-intl, react-i18next) add complexity and often require route changes for locale prefixes.",
        pt: "Adicionar internacionalização sem complicar demais o codebase. Bibliotecas i18n completas (next-intl, react-i18next) adicionam complexidade e frequentemente requerem mudanças de rota para prefixos de locale.",
      },
      solution: {
        en: "Lightweight custom Context with a translations object. A simple useI18n() hook returns the t() function. Language toggle in the header. No route changes needed - the locale is client state.",
        pt: "Context customizado leve com um objeto de traduções. Um hook simples useI18n() retorna a função t(). Toggle de idioma no header. Nenhuma mudança de rota necessária - o locale é estado client.",
      },
      tradeoffs: {
        en: "For a production app, I'd use next-intl for proper SEO (locale in URL, hreflang tags). But for this demo, the custom solution is simpler and showcases that you don't always need a library. Trade-off: no URL-based locale means search engines see one language only.",
        pt: "Para um app de produção, eu usaria next-intl para SEO adequado (locale na URL, tags hreflang). Mas para esta demo, a solução customizada é mais simples e mostra que nem sempre você precisa de uma biblioteca. Trade-off: sem locale baseado em URL significa que buscadores veem apenas um idioma.",
      },
      codeExample: `const { t, locale, setLocale } = useI18n()

// Usage
<h1>{t('hero.title')}</h1>
<button onClick={() => setLocale('pt')}>
  PT
</button>`,
      techTags: ["i18n", "Context", "UX"],
    },
  ],
}


