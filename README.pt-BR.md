# GenesiS Ecommerce

[English](README.md) · [Demo publicada](https://genesis-ecommerce.vercel.app) · [Auditoria](docs/AUDIT.pt-BR.md)

Uma vitrine com oito produtos fictícios. O projeto explora como distribuir consultas ao catálogo, preferências e regras do carrinho no Next.js. Abra Bastidores para conhecer as decisões. A publicação pode diferir deste build local.

![Desktop](docs/desktop.png)

<img src="docs/mobile.png" width="260" alt="Página inicial no celular">

## Explore a demo

Filtre por categoria, busque sem acentos e ordene pela tabela de preços ativa. Compartilhe a URL ou abra um produto para ver outros da mesma categoria quando disponíveis. Favorite um item, adicione-o duas vezes e altere a quantidade. A demo limita a quantidade ao estoque fictício e arredonda o imposto simulado de 10% uma vez por subtotal. Não há cobrança ou conta real.

### Checkout com Pix simulado

Selecione **Finalizar compra · Pix** e mantenha a aba aberta. Leia o QR com a câmera ou abra o link em outra aba. Quem tiver o link pode aprovar ou recusar a simulação por dez minutos. Com armazenamento compartilhado vale a primeira decisão. A recusa mantém o carrinho. A aprovação desconta as quantidades compradas e salva até 30 pedidos no navegador de origem, com entrega fictícia em cinco dias. Acesse **Meus pedidos** pelo ícone de pacote. O histórico usa localStorage, não tem valor de comprovante e não é sincronizado entre dispositivos.

Para testar com celular físico, inicie a compra usando um endereço acessível aos dois aparelhos, fora de localhost. Sem Redis, a URL da demo inclui valor, idioma, identificador aleatório e prazo de validade. As decisões ficam em cada processo. Se a sincronização falhar, informe no checkout o código exibido no celular. Os códigos simulam a interação e não comprovam pagamento. Em múltiplas instâncias, inclusive na Vercel, configure juntas `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` apenas no servidor para compartilhar o estado temporário. O QR contém apenas uma URL da demo.

## Arquitetura

Next.js 16.5.3 App Router · React 19.3.1 · TypeScript · Tailwind CSS 4 · Radix Slot · next-themes

```mermaid
flowchart LR
  URL --> RSC
  Catalog --> RSC --> UI
  UI -->|ID| Action
  Catalog --> Action -->|Product| Context --> UI
  Cookie --> RSC
```

As rotas em `app/` consultam `lib/catalog/` no servidor. Limites de Suspense independentes permitem que as seções da home resolvam separadamente. O cache do React compartilha a busca entre metadados e detalhe na mesma requisição. A Server Action confere o ID e devolve o registro antes de o cliente alterar o estado. Essa requisição extra demonstra a fronteira e não persiste pedidos.

Os controles interativos em `components/` usam Context. Carrinho e favoritos sobrevivem à navegação interna e são limpos ao recarregar. As regras puras ficam em `lib/domain.ts`, os testes em `tests/` e as imagens em `public/`.

## Idioma e preços

O cookie de idioma tem prioridade sobre Accept-Language, com inglês como padrão. Isso torna a renderização dinâmica. O tema usa armazenamento do navegador. Inglês seleciona en-US e USD, português seleciona pt-BR e BRL. Os preços são independentes, em centavos, sem conversão cambial. Um idioma novo exige catálogo, chaves tipadas em `lib/i18n/`, detecção, rótulos e política de preços explícita.

## Instalação e validação

Node.js 22.22.0 · pnpm 9.15.5

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Acesse http://localhost:3000. Defina `DEMO_LATENCY=1` em `.env.local` e reinicie o ambiente de desenvolvimento para ver seções com atraso. A produção ignora essa opção.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm e2e
pnpm audit
```

Os testes do Node cobrem preços, estado e catálogo. Playwright inicia a produção na porta 3147 e verifica fluxos e axe na home. Use `pnpm format` para Prettier. Para publicar, use hospedagem Next.js com Node, instalação congelada, `pnpm build` e `pnpm start`. Não são necessárias chaves externas.

## Desempenho e limitações

Uma execução local de produção mediu FCP da home em 212 ms (desktop) e 228 ms (viewport mobile). Defina `CAPTURE=1` ao executar `pnpm e2e` para substituir as capturas e imprimir os tempos. As condições de laboratório estão na auditoria.

Próximos passos incluem testes com leitores de tela, cobertura em WebKit e documentação da origem dos assets antes de reutilizá-los. O repositório não comprova direitos de redistribuição das imagens.
