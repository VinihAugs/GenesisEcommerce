# GenesiS Ecommerce

[English](README.md) · [Demo publicada](https://genesis-ecommerce.vercel.app) · [Auditoria](docs/AUDIT.pt-BR.md)

Uma vitrine com oito produtos fictícios. O projeto explora como distribuir consultas ao catálogo, preferências e regras do carrinho no Next.js. Abra Bastidores para conhecer as decisões. A publicação pode diferir deste build local.

[Relatório do redesign e galeria desktop/mobile](docs/redesign/README.md)

![Desktop](docs/desktop.png)

<img src="docs/mobile.png" width="260" alt="Página inicial no celular">

## Explore a demo

Filtre por categoria, busque sem acentos e ordene pela tabela de preços ativa. Compartilhe a URL ou abra um produto para ver outros da mesma categoria quando disponíveis. Favorite um item, adicione-o duas vezes e altere a quantidade. A demo limita a quantidade ao estoque fictício e arredonda o imposto simulado de 10% uma vez por subtotal. Não há cobrança ou conta real.

### Checkout com Pix simulado

Selecione **Finalizar compra · Pix** e mantenha a aba aberta. Leia o QR com a câmera ou abra o link em outra aba. Quem tiver o link pode aprovar ou recusar a simulação por dez minutos. Com armazenamento compartilhado vale a primeira decisão. A recusa mantém o carrinho. A aprovação desconta as quantidades compradas e salva até 30 pedidos no navegador de origem, com entrega fictícia em cinco dias. Acesse **Meus pedidos** pelo ícone de pacote. O histórico usa localStorage, não tem valor de comprovante e não é sincronizado entre dispositivos.

#### Prazo e recuperação

A API recalcula os preços pelos IDs e quantidades. A tela aberta consulta a decisão a cada dois segundos. Recarregar a aba recupera o carrinho e a sessão pendente. Depois de editar o carrinho, use **Retomar compra**. A compra mantém as quantidades originais. Acréscimos posteriores e itens removidos e adicionados novamente permanecem no carrinho. Fechar a aba original pode perder uma compra pendente mesmo com aprovação posterior pelo celular. O checkout de origem grava o histórico.

| Modo | O que é compartilhado | Limite |
| --- | --- | --- |
| Portátil (padrão) | A URL assinada contém ID aleatório, prazo, tabela de preços e total. Todas as instâncias do mesmo build podem verificá-la. | A decisão fica no processo. Instâncias isoladas podem divergir. Se a atualização automática falhar, digite o código da demo exibido no celular. |
| Redis REST | A URL contém um ID opaco. Uma operação Lua registra a primeira escolha e preserva o prazo original. | Requer uma base compartilhada. Configuração parcial ou indisponibilidade retorna HTTP 503. |

Para testar com celular, use um endereço acessível pelos dois aparelhos. Qualquer pessoa com o link pode escolher o resultado da simulação. A assinatura HMAC e o código curto não autenticam uma pessoa nem comprovam pagamento.

#### Configuração do servidor

O uso local dispensa credenciais. Para que links portáteis sobrevivam a outro build, defina `PIX_SESSION_SECRET` com o mesmo segredo aleatório de alta entropia em todas as instâncias (mínimo de 32 caracteres). Na ausência dessa variável o compilador gera uma chave por build no servidor. Proteja os artefatos do servidor. Para compartilhar decisões, configure juntas `UPSTASH_REDIS_REST_URL` (HTTPS) e `UPSTASH_REDIS_REST_TOKEN`. Mantenha os valores no servidor, fora do Git e sem o prefixo `NEXT_PUBLIC_`.

A API aceita JSON de até 4096 bytes. Cada processo limita o grupo de requisições do cliente a 40 escritas e 180 leituras por minuto. Fora da Vercel as requisições compartilham um contador local por operação. O Redis também limita escritas entre instâncias. Esses limites são adequados à demonstração e não substituem proteção de borda.

[Carrinho](docs/cart-checkout.png) · [Checkout com QR](docs/pix-qr.png) · [Decisão no celular](docs/pix-mobile.png) · [Aprovação](docs/pix-approved.png) · [Pedidos](docs/orders.png)

Capturas do build local de produção. A tela de celular usa viewport de 390 × 844 no Chromium. O QR e o código da demo são exemplos temporários.

## Arquitetura

Next.js 16.5.3 App Router · React 19.3.1 · TypeScript · Tailwind CSS 4 · Radix Slot · next-themes

```mermaid
flowchart LR
  URL --> RSC
  Catalog --> RSC --> UI
  UI -->|ID| Action
  Catalog --> Action -->|Product| Context --> UI
  Cookie --> RSC
  Context -->|IDs + quantities| PixAPI
  PixAPI -->|QR URL| Checkout
  Phone -->|approve / deny| PixAPI
  PixAPI -->|HMAC| Portable[Process memory]
  PixAPI -->|Lua + TTL| Redis[(Optional Redis)]
  Checkout -->|poll / demo code| PixAPI
  Checkout -->|approved| Context
  Context --> sessionStorage
  Checkout -->|approved| localStorage --> Orders
```

As rotas em `app/` consultam `lib/catalog/` no servidor. Limites de Suspense independentes permitem que as seções da home resolvam separadamente. O cache do React compartilha a busca entre metadados e detalhe na mesma requisição. A Server Action confere o ID e devolve o registro antes de o cliente alterar o estado. Essa requisição extra demonstra a fronteira e não persiste pedidos.

Os controles interativos em `components/` usam Context. O Context recupera IDs e quantidades do sessionStorage com o catálogo de exemplo. Os favoritos são limpos ao recarregar. As regras puras ficam em `lib/domain.ts`, os testes em `tests/` e as imagens em `public/`.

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

Os testes do Node cobrem preços, armazenamento, sessões, limites e erros do Redis. Playwright inicia a produção na porta 3147, decodifica o QR e executa axe na home e na compra. Use PIX_CAPTURE=1 para atualizar as capturas do checkout. Execute pnpm test:redis separadamente com as duas variáveis Redis exportadas para uma base de teste descartável. O teste grava chaves temporárias e é pulado sem credenciais. Use `pnpm format` para Prettier. Para publicar, use hospedagem Next.js com Node, instalação congelada, `pnpm build` e `pnpm start`. Não são necessárias chaves externas.

## Desempenho e limitações

A auditoria anterior mediu FCP da home em 212 ms (desktop) e 228 ms (viewport mobile). Defina `CAPTURE=1` ao executar `pnpm e2e` para substituir as capturas e imprimir os tempos. As condições de laboratório estão na auditoria.

Próximos passos incluem testes com leitores de tela, cobertura em WebKit e documentação da origem dos assets antes de reutilizá-los. O repositório não comprova direitos de redistribuição das imagens.
