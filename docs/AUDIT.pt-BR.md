# Auditoria incremental do GenesiS Ecommerce

29/12/2026 · Windows x64 · Node 22.22.0 · pnpm 9.15.5 · Chromium headless · Redis 7.0.15 local no Ubuntu via WSL

## Escopo e resultado

A comparação de `2e7932dbca99c9dd0382df0209248201ef99a1bc` com `624b3a6` identificou 15 arquivos alterados, 728 linhas adicionadas e 8 removidas antes dos ajustes desta auditoria. A base encerrava a experiência no carrinho. A revisão seguinte introduziu checkout Pix simulado, QR, decisão entre navegadores, confirmação alternativa, histórico e Redis opcional. As correções abaixo estão na árvore local sobre `624b3a6`.

**A demonstração funciona sem provedor externo.** No modo portátil, duas instâncias do mesmo build conseguem ler o mesmo QR. A assinatura garante integridade dos campos assinados. Só uma base compartilhada coordena escolhas concorrentes entre processos. Quem recebe a URL ainda pode decidir o resultado fictício. Não há identidade financeira, movimentação de dinheiro ou comprovante.

[Carrinho e checkout](cart-checkout.png) · [QR Code](pix-qr.png) · [Tela de decisão](pix-mobile.png) · [Aprovação](pix-approved.png) · [Meus pedidos](orders.png)

As capturas são do servidor local de produção, com desktop de 1440 × 1024 e uma segunda sessão Chromium de 390 × 844 em português. O valor permanece na tabela USD escolhida no desktop em inglês. Os links capturados estão vinculados à demo local. Para gerar outros, execute o build e use `$env:PIX_CAPTURE="1"` antes de `pnpm e2e` no PowerShell.

## Achados e correções

A gravidade descreve impacto na integridade da demonstração, disponibilidade e experiência do usuário.

| Prioridade | Evidência em 624b3a6 | Mudança local e limite |
| --- | --- | --- |
| Alta | A sessão portátil era interpretada sem assinatura. O código usava um hash público. | HMAC-SHA-256 sobre ID, prazo, tabela e total. O código hexadecimal de oito caracteres usa um domínio distinto e a decisão. Comparações de tamanho fixo. O código curto só comunica uma decisão da simulação. |
| Alta | O Redis lia sessão e gravava escolha em comandos separados, com um novo TTL para a escolha. | Uma chave por compra, criação condicional com PXAT, leitura e primeira decisão em Lua com KEEPTTL. Uma sessão ausente não é recriada. |
| Alta | Reprocessar uma compra podia descontar quantidades novamente ou atingir uma nova linha com o mesmo produto. | O estado registra os últimos 30 IDs liquidados na aba. O desconto usa produto e identidade da linha original. Pedidos já salvos não são duplicados. |
| Média | A API lia o corpo completo e só limitava o tamanho do mapa em memória. | JSON com campos estritos, até 4096 bytes medidos no fluxo, cinco segundos para leitura, catálogo como fonte de preço, rejeição de quantidade inválida, duplicatas e POST marcado como cross-site. |
| Média | Sem limite de requisições ou coordenação de escritas entre instâncias. | Janela de 60 s com 40 escritas e 180 leituras por grupo e processo. Com Redis, escritas válidas na etapa do limitador compartilhado também passam por INCR e EXPIRE atômicos. HTTP 429 inclui Retry-After de 60 s. |
| Média | Polling ignorava respostas antigas sem interromper a requisição. Erros podiam causar tentativas sem prazo. | AbortController por tentativa e limpeza ao sair. Timeout do navegador de 8,5 s e do Redis de 3 s por comando. Intervalo normal de 2 s e recuo até 15 s em falhas. A decisão terminal encerra o ciclo. |
| Média | Recarregar apagava o carrinho. A aba podia ficar sem contexto ou iniciar uma segunda sessão. | sessionStorage registra IDs, chaves de linha, quantidades e compra pendente. O catálogo recompõe dados. A tela mostra a composição original, permite retomar e recupera o resultado após recarga. |
| Média | Escritas de histórico em abas distintas podiam se sobrepor. | Web Locks serializa a leitura e gravação em navegadores compatíveis. O histórico guarda o ID curto da sessão sem assinatura e sem chave da linha. LocalStorage é editável e não é fonte de autoridade. |
| Baixa | O QR tinha descrição genérica e faltava esclarecer a natureza do código nos dois idiomas. | Nome acessível, título com anúncio de mudança, mensagens em inglês e português, identificação da compra, layout móvel e seção sobre concorrência em Bastidores. |

## Arquitetura e operação

- `app/api/pix/route.ts` coordena entrada, catálogo, sessão e decisão. `lib/pix/input.ts` trata bytes, limites e linhas. `lib/pix/session.ts` contém assinatura e escolha local. `lib/pix/store.ts` concentra REST e Lua. Os dois READMEs mostram o fluxo completo.
- A URL portátil dura 600 s. A chave opcional `PIX_SESSION_SECRET` deve ser aleatória, privada e comum aos servidores, com no mínimo 32 caracteres. Sem ela, `next.config.mjs` gera 32 bytes aleatórios para o build via [defineServer do Next.js](https://nextjs.org/docs/architecture/nextjs-compiler). Um novo build ou troca de segredo pode invalidar links anteriores. As URLs antigas sem assinatura não são aceitas como compras ativas. O histórico anterior continua legível.
- As rotas de checkout, decisão e pedidos enviam política de referência restritiva e instrução de não indexação. O link portátil contém prazo, lista de preços e total em texto legível. Não registrar URLs completas em telemetria. Proteger artefatos do servidor. Na verificação local, a chave gerada não foi encontrada em 24 arquivos JS públicos de um build. A verificação não cobre logs de terceiros.
- O limite local usa o IP indicado por x-real-ip se o ambiente declara Vercel e o endereço é válido. Caso contrário, há um grupo compartilhado por operação. Confirmar a política do proxy antes de confiar nesse cabeçalho. Contadores locais não substituem proteção de borda. Leituras não têm cota distribuída.
- Com Redis, configurar em conjunto `UPSTASH_REDIS_REST_URL` HTTPS e `UPSTASH_REDIS_REST_TOKEN`. O servidor não segue redirecionamentos. Erros de configuração ou transporte resultam em 503 sem trocar de modo. Referências de implementação incluem o [contrato REST do Upstash](https://upstash.com/docs/redis/features/restapi) e o [comando EVAL do Redis](https://redis.io/docs/latest/commands/eval/).
- `lib/cart-state.ts`, `lib/cart-context.tsx`, `lib/orders.ts` e `components/checkout-button.tsx` implementam a reidratação, a criação da compra e a aplicação do resultado. O pequeno catálogo passa também ao cliente para validar a restauração. Reavaliar se o catálogo crescer.
- As rotas em `app/cart`, `app/checkout`, `app/pix/[id]` e `app/orders` separam as quatro telas. A entrega ilustrativa fica cinco dias depois da criação da sessão. O pedido só entra no histórico do navegador de origem após observar a aprovação. Fechar a aba antes disso pode perder o registro. Uma aba nova não recupera a sessão encerrada. O comportamento de restaurar abas fechadas varia por navegador.

## Evidências da rodada incremental

| Ambiente | Verificação | Resultado |
| --- | --- | --- |
| Geral | pnpm install --frozen-lockfile | Passou em diretório vazio com manifesto e lockfile, cache local e nova instalação congelada no projeto. |
| Geral | pnpm typecheck, pnpm lint, pnpm build | Passaram. Lint sem avisos. As rotas continuam dinâmicas. |
| Geral | pnpm test | 10/10. Inclui sessão assinada e prazo exato, código de outra sessão, limite de bytes sem Content-Length, janela de cota, reaplicação após restauração, remoção e reinserção, falhas REST simuladas. |
| Geral | pnpm audit e git diff --check | Nenhuma vulnerabilidade conhecida reportada. Diff aprovado. |
| Sem Redis | pnpm e2e contra next start | 12/12 em 24,8 s na última rodada. QR decodificado com jsQR. Fluxos em contextos separados, recusa, aprovação, repetição, alteração do carrinho, recarga, fechamento de aba, retorno após 503 simulado e código alternativo. |
| Sem Redis | Dois processos do mesmo build | Ambos leram pending. O segundo aprovou e o primeiro aceitou o código. Não há arbitragem global sem estado compartilhado. |
| Sem Redis | Cota em processo separado | 40 criações HTTP 200, a 41ª retornou 429 com Retry-After 60. |
| Redis local | Redis 7.0.15 em socket Unix, sem persistência | Criação NX e PXAT, 20 decisões concorrentes pela operação Lua com um único resultado, prazo absoluto inalterado, contador com TTL e registro ausente após expirar. Foi usado TTL curto para esta prova. |
| Redis local | Adaptador HTTPS temporário de teste, dois processos Next | Ambos leram pending. Oito decisões concorrentes entre os dois retornaram a mesma escolha. O adaptador traduziu requisições JSON para o Redis real. |
| Redis local | pnpm test:redis | 1/1 contra o adaptador. Teste opcional de criação duplicada, oito escolhas, limite e expiração em cinco segundos. Para repetir, exportar as duas variáveis Redis para uma base descartável. Sem as duas o teste é pulado. |
| Redis local | Playwright com adaptador HTTPS | 5/5 testes Pix aplicáveis. Excluído o caso de código portátil. Não somar esse subconjunto à cobertura dos 12 testes sem Redis. |
| Falha de Redis | Processos separados com URL sem token e endpoint local indisponível | Ambos retornaram 503 ao criar sessão. Testes isolados também cobriram token sem URL, erro HTTP e resposta inconsistente. |
| Acessibilidade | axe com regras WCAG A e AA 2.0 e 2.1 selecionadas | Passou na home em duas larguras, carrinho, QR, decisão e aprovação móveis e histórico. Verificação de largura sem estouro nos cenários capturados. |
| Externo | Upstash hospedado, Vercel distribuída, CI remota, telefone físico | Não validados. Não havia credenciais do Upstash disponíveis. Sem push ou alteração de ambiente remoto. |

O primeiro ensaio de acessibilidade móvel falhou porque o axe precisava de um contexto explícito. O teste agora abre o contexto e a página separadamente. Um erro de ordem de inicialização da tradução no carrinho foi corrigido antes da bateria final. O código de produção não recebeu exceções para passar nos testes.

## Avaliação comparativa

Notas editoriais para um projeto demonstrativo. A coluna anterior reproduz as notas finais da primeira auditoria. Os resultados de desempenho anteriores são históricos.

| Critério | Anterior | Atual | Justificativa |
| --- | ---: | ---: | --- |
| Qualidade de código | 8 | 8,5 | Validação e regras de sessão extraídas. O efeito de checkout ainda concentra várias etapas. |
| Arquitetura | 8 | 8,5 | Dois modos explícitos, decisão atômica opcional e recuperação por aba. Sem histórico central. |
| Domínio da stack | 8 | 9 | Route Handler, compilação exclusiva do servidor, Context e ciclo de vida de requisições testados em produção local. |
| Segurança | 8 | 8 | HMAC, prazo e limites compensam a ampliação da API. O link autoriza uma escolha fictícia e os limites dependem do proxy. |
| Performance | 7 | 7 | Menos consultas durante falhas, mas catálogo no cliente e polling adicionam custo. Sem novo benchmark comparável. |
| Testes | 8 | 9 | 10 testes Node, 12 em Chromium e integração Lua com Redis real local. Faltam outros motores e provedor hospedado. |
| Acessibilidade | 7 | 8 | Axe ampliado para o checkout, alternativa textual e anúncios de estado. Faltam testes assistivos manuais. |
| Documentação | 8 | 9 | Diagramas, imagens, variáveis e matriz explícita dos modos e falhas. |
| Diferencial competitivo | 8 | 9 | Demonstra decisões entre dispositivos e limites concretos de consistência distribuída. |
| Valor de portfólio | 8 | 9 | Fluxo reproduzível e decisões defensáveis. Ainda requer validação hospedada e de direitos visuais. |

## Próximas verificações

1. Em um ambiente de teste, validar com Upstash hospedado e múltiplas instâncias reais. Conferir compatibilidade de comandos, latência de leitura, limites do plano, cabeçalho de IP e expiração com relógios distribuídos.
2. Usar câmera de celular real com HTTPS, alternar entre abas, testar VoiceOver, NVDA, zoom e contraste em ambos os temas. Repetir no Safari e Firefox.
3. Medir o custo do catálogo no cliente e do polling. Fora de navegadores com Web Locks, gravações simultâneas no histórico ainda podem se sobrepor. Falhas de armazenamento ou fechamento abrupto não têm garantia transacional. Manter essas limitações explícitas.

---

## Registro histórico da primeira auditoria

O conteúdo a seguir descreve o estado de 28/12/2026. Onde houver diferenças, prevalecem as conclusões incrementais acima.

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
