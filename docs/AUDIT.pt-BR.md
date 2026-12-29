# Auditoria do GenesiS Ecommerce

28/12/2026 · Windows x64 · Node 22.22.0 · pnpm 9.15.5

## Diagnóstico inicial

O App Router já separava as consultas assíncronas da home em componentes de servidor. Os cartões interativos usavam Context. O catálogo local tinha oito produtos e quatro categorias em destaque. A revisão encontrou divergências entre essa implementação, o README e as páginas técnicas.

| Gravidade | Evidência inicial | Tratamento |
| --- | --- | --- |
| Crítica | O audit do lockfile original registrou 67 avisos, incluindo 4 críticos, 30 altos, 29 moderados e 4 baixos. | Next 16.5.3, React e DOM 19.3.1, atualização de PostCSS e resoluções transitivas no manifesto. |
| Alta | Um Set no módulo de servidor misturava favoritos dos visitantes. A ação do carrinho aceitava o nome do cliente e registrava sucesso sem consultar o catálogo. | Favoritos por árvore React. A ação recebe somente o ID, valida o produto local e devolve o registro. Sem logs de entrada ou invalidação global. |
| Alta | ignoreBuildErrors permitia enviar uma categoria traduzida inteira a uma função que comparava texto em inglês. | Verificação ativa, chave correta e seção relacionada condicional. |
| Média | A listagem ignorava category e as contagens eram fictícias. Faltavam busca e ordenação. | Formulário GET com URL compartilhável, busca normalizada, filtros, ordenação por tabela, contagens calculadas e estado vazio. |
| Média | Imposto e total arredondados em unidades inteiras, quantidades sem limite e incrementos baseados no valor renderizado. | Centavos, arredondamento único do imposto de 10%, estoque simulado, mudanças funcionais e testes de limites. |
| Média | Atrasos incondicionais, imagens sem otimização, fontes externas e métricas sem protocolo. | Atrasos opcionais apenas em desenvolvimento, next/image com sizes, fontes do sistema e medição no navegador. |
| Média | Inglês fixo no HTML, links com botões aninhados, navegação oculta no celular, ícones sem nome e links sociais vazios. | Idioma por requisição, nomes acessíveis, link de salto, foco, movimento reduzido, menu mobile e link do repositório. |
| Média | Ausência de testes, dependência de lint e CI. | ESLint com zero avisos permitidos, testes Node, Playwright, axe e workflow. |
| Baixa | Checkout sem ação e material técnico descrevendo banco e cache inexistentes. | Removido o botão inerte, preservados resumo e aviso de simulação. Exemplos revisados em Arquitetura e Bastidores. |

## Arquivos e decisões

- `app/` contém rotas, metadados, fallback de erro e página ausente. As preferências de idioma exigem renderização dinâmica. O build identificou todas as rotas como dinâmicas. O cache de React evita repetir a busca do produto entre metadados e página. Relacionados dependem da categoria e ficam sob Suspense.
- `lib/catalog/`, `lib/domain.ts` e `lib/actions.ts` separam dados, cálculos e entrada remota. Os conjuntos são pequenos, sem necessidade de banco ou cache persistente. A ação acrescenta uma ida ao servidor para demonstrar validação. O carrinho continua editável no cliente e não serve como base para cobrança.
- `lib/cart-context.tsx` separa o comando estável de inclusão da leitura das linhas. Favoritos e carrinho duram até a recarga. Isso evita confiar em preços gravados no navegador. Os cartões recebem o produto bilíngue para permitir a troca de idioma. O custo de serialização deve ser revisto se o catálogo crescer.
- `lib/i18n*`, `lib/locale.ts`, `lib/request.ts` e `components/` tratam preferência, apresentação, tema e interação. O cookie guarda só o idioma. O tema usa next-themes. Ainda há rótulos condicionais bilíngues nos componentes. Não há suporte a japonês.
- `components/ui/button.tsx` mantém Slot do Radix. Entre 65 candidatos em UI, hooks e estilos antigos, apenas esse botão tinha referência da aplicação. Os outros 64 arquivos foram movidos para backup temporário após verificar imports e alterações locais. Estilos ativos em `app/globals.css`. Retiradas bibliotecas desses exemplos e Analytics para dispensar telemetria externa.
- `package.json`, `pnpm-lock.yaml`, configurações Next e ESLint, `tests/`, `playwright.config.ts` e `.github/workflows/ci.yml` formam a base de verificação. Os overrides tratam semver 7, Zod do plugin React Hooks, source-map-js, browserslist e baseline-browser-mapping. Revisar quando as dependências diretas forem atualizadas.
- `README.md`, `README.pt-BR.md`, `lib/dev-docs/` e `docs/` documentam comportamento e limitações. A [publicação](https://genesis-ecommerce.vercel.app) indicada pelo GitHub retornou HTTP 200 e título GenesiS Ecommerce antes de qualquer publicação desta revisão.

## Segurança e procedência

A busca limita o tamanho dos parâmetros e usa texto escapado pelo React. Não há HTML de entrada injetado, redirecionamento fornecido pelo usuário ou imagens remotas autorizadas na configuração. Não identifiquei credenciais nos arquivos de aplicação revisados. O escopo não inclui histórico completo de segredos, pentest ou serviços externos. A procedência e as licenças dos arquivos visuais em public não estão documentadas. Confirmar direitos antes de redistribuí-los. O [boletim do Next.js](https://nextjs.org/blog/december-2026-security-release) orientou a revisão da versão inicial.

## Validações locais

| Etapa | Resultado |
| --- | --- |
| pnpm install --frozen-lockfile | Aprovada em diretório temporário vazio com manifesto e lockfile finais, usando cache de pacotes. Demais comandos no projeto. |
| pnpm typecheck e pnpm lint | Aprovados com geração de tipos e zero avisos do ESLint. |
| pnpm test | 6 de 6. Inclui integração entre ação e catálogo local, preços, idioma, estoque, filtros e dados. |
| pnpm build | Aprovado com Turbopack e checagem de tipos. |
| pnpm e2e | 6 de 6, servidor de produção em 127.0.0.1 porta 3147, um worker. Abrange produto, favorito, carrinho, navegação mobile, troca de preferências, busca vazia, 404, falha de escrita no armazenamento e teclado no Dev Mode. |
| axe | Home desktop e mobile sem violações nas regras selecionadas WCAG 2.0 e 2.1 A e AA. Não comprova conformidade integral. |
| pnpm audit | Nenhuma vulnerabilidade conhecida reportada no lockfile final. |
| git diff --check | Aprovado. Git avisou sobre conversão futura de LF para CRLF no Windows. |
| GitHub Actions e deploy | Não executados remotamente. Nenhum push ou mudança na Vercel. |

O primeiro axe encontrou divergência entre a sigla visível e o nome do botão de idioma. O nome agora inclui ambos. Outro teste acionava a troca durante uma navegação ainda pendente. O teste passou a aguardar o campo traduzido em cada etapa. O fluxo mobile passou em três repetições adicionais. A troca imediata durante uma transição ainda merece teste manual.

## Evidência de desempenho

Capturas locais da home em [desktop](desktop.png) e [mobile](mobile.png). Após o build, executar `$env:CAPTURE="1"` no PowerShell e `pnpm e2e`. O teste coleta Paint Timing e Resource Timing após networkidle. Chromium headless 161.0.8219.4, Windows, localhost, contexto novo por teste, inglês, tema escuro, movimento reduzido, sem limitação artificial de rede ou CPU.

| Viewport | FCP | Soma encodedBodySize de recursos com .js na URL |
| --- | ---: | ---: |
| 1440 × 960 | 212 ms | 167880 bytes |
| 390 × 844 | 228 ms | 167880 bytes |

Uma observação por viewport na execução final. A soma pode incluir pré-carregamento. Não representa custo de execução nem tamanho de todos os bundles. O servidor já havia atendido outros testes. Sem comparação válida com o build antigo, dados de campo, Lighthouse, LCP, TTI ou CLS. O viewport estreito não reproduz o hardware de um celular.

## Avaliação técnica

Notas editoriais de 0 a 10 para esta demonstração. Não são resultados de benchmark.

| Critério | Antes | Depois | Evidência e limite |
| --- | ---: | ---: | --- |
| Qualidade de código | 5 | 8 | Tipos antes ignorados, agora checados. Regras puras e lint. Restam textos locais. |
| Arquitetura | 6 | 8 | Suspense já existia. Estado isolado e consulta reaproveitada. Layout dinâmico global. |
| Domínio da stack | 6 | 8 | Ação antes ilustrativa agora valida o catálogo. Form GET e metadados dinâmicos. |
| Segurança | 3 | 8 | Estado compartilhado e avisos corrigidos. Sem revisão externa. |
| Performance | 4 | 7 | Esperas removidas de produção e imagens responsivas. Evidência apenas local. |
| Testes | 0 | 8 | De nenhuma suíte para seis testes Node e seis de navegador. Só Chromium. |
| Acessibilidade | 4 | 7 | Nomes e navegação corrigidos. Axe limitado à home, leitor de tela pendente. |
| Documentação | 4 | 8 | Métricas sem origem substituídas por protocolo, limites e guias bilíngues. |
| Diferencial competitivo | 5 | 8 | Bastidores mostra decisões verificáveis, inclusive custo da ação e limites do cache. |
| Valor de portfólio | 5 | 8 | Fluxos demonstráveis, capturas reais e CI configurada. Publicação atualizada e direitos visuais pendentes. |

## Próximos passos e testes manuais

1. Confirmar autoria e licenças dos assets. Validar com NVDA e VoiceOver, teclado, zoom de 200%, contraste claro e escuro e telas físicas estreitas. Conferir troca rápida de idioma durante navegação e feedback ao atingir o limite do estoque.
2. Executar CI hospedada, incluir WebKit e Firefox e ampliar axe para catálogo, detalhes e carrinho. Exercitar falha de rede na ação e recuperação da página. ESLint 9.39.5 está depreciado. Os peers de import, jsx-a11y e react instalados ainda excluem ESLint 10. Reavaliar em conjunto.
3. Medir várias execuções em ambiente publicado com rede controlada. Centralizar textos bilíngues restantes antes de adicionar outro idioma. Não presumir conversão cambial.
