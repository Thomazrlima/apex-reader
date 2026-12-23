# Interface • celular, desktop e RTL

## Direção visual
A interface deve recuar: fundo neutro, alto contraste, tipografia discreta, sem ornamentação acima da arte. Sem preencher espaço com colunas ou anúncios. Toolbar recolhível, reabre ao toque/tecla; nunca escondê-la definitivamente. A abertura respeita capas singulares e a proporção original das páginas. Paleta/identidade definitivas serão validadas com referências autorizadas; não incorporar scans ou copiar interface de terceiros.

## Celular (prioridade)
- Tela única centralizada, proporção preservada, largura ajustada e zoom/pan acessíveis. Barras compactas com voltar, capítulo, página e mais configurações.
- Botões “Anterior” (direita) e “Próxima” (esquerda), rótulos visíveis/aria-label. Ao avançar RTL, deslize do dedo da esquerda para a direita. Tocar zonas laterais é opcional e nunca impede botões.
- Respeitar scroll vertical e gesto de ampliar do navegador; enquanto zoom ativo não interpretar pan como troca de página. Não usar `user-scalable=no`.
- Rotação mantém página; reavaliar modo único/duplo somente quando houver espaço real. Áreas tocáveis ≥44×44 CSS px como alvo de produto.
- Carregamento em skeleton com proporção já reservada, erro com botão tentar novamente. Não antecipar o capítulo inteiro.

## Desktop
- Modo duplo opcional, folhas em sequência lógica: primeira à direita e segunda à esquerda. Não espelhar a imagem. Modo único sempre disponível.
- Capa, folha editorial e contracapa marcadas `singleton`; spread panorâmico é um único asset, nunca dividido. Emparelhamento somente de páginas consecutivas `pairable` dentro do mesmo capítulo, sem inserção automática de brancos. Se uma página ficar sem par, mostrar sozinha.
- Exemplo sintético de manifesto: CAPA → [1 à direita, 2 à esquerda] → [3 à direita, 4 à esquerda] → CONTRACAPA. Se mudar o capítulo, formar novo grupo. A ordem narrativa continua 1, 2, 3, 4.
- Teclado: seta esquerda próxima, direita anterior; PageDown próxima, PageUp anterior; Home/End limites; Escape fecha overlay/zoom; atalhos não sequestram campos de formulário. Mostrar ajuda rápida e botão de modo de leitura.

## Animação e zoom
Page turn é opcional, curta e não interfere na posição lógica. Preferência do sistema `prefers-reduced-motion` deve desativar transições por padrão; preferência própria pode escolher sem animação. Não usar deformação 3D que recorte arte. Acessos ativos e foco acompanham navegação. Zoom começa no centro ou ponto tocado; precisa retornar a 100%; somente ampliar até que a resolução de origem ainda faça sentido, sem prometer detalhes que não existem.

## Acessibilidade
Interface por elementos semânticos nativos, ordem do foco e DOM coerentes com sequência lógica, não com inversões visuais. WCAG 2.2 AA como alvo (contraste 4,5:1 para texto normal, controles com foco destacado, operação completa por teclado). Indicador de posição anunciado com região aria-live educada, sem narrar carregamento a cada movimento. Texto alternativo curto, significativo e aprovado para cada página pública; não extrair balões nem publicar roteiro privado. Acessibilidade de conteúdo (transcrições explícitas) depende de consentimento editorial e revisão separada; alt curto não substitui uma transcrição completa.

Referências de plataforma: [MDN picture](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture), [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Referências funcionais observadas (não cópia visual)
A consulta direta à interface do MangaDex não permitiu verificar screenshots; não há afirmação de inspeção visual do reader. A documentação oficial [MangaDex API Docs](https://gitlab.com/mangadex-pub/mangadex-api-docs) é referência do conceito de separar metadados e entrega, não uma integração prevista. O [README do Suwayomi WebUI](https://github.com/Suwayomi/Suwayomi-WebUI#features) documenta interface desktop/mobile, modos de leitura, escalas de página, teclas e histórico. Estes são princípios funcionais, não desenho a copiar. APEX propõe experiência autoral própria: página única simples no telefone, dupla RTL com primeiro quadro/folha à direita no desktop, toolbar acionada por gesto ou teclado, progresso local e pré-carga limitada a páginas adjacentes. Não incorporar screenshots, fontes, código ou imagens dessas referências. A maquete inicial é proposta, não reprodução comprovada de interface alheia.

## Organização próxima do leitor de mangá de referência, com identidade original
Referência visual pública para estudo de organização: [publicação MangaDex de 2021](https://x.com/MangaDexRE/status/1420043843894980619) e [página descritiva com exemplos de settings](https://everythingmoe.com/s/mangadex). Links apenas, sem incorporar as imagens. A interface direta não retornou captura verificável; estas referências e o README funcional orientam propostas abaixo, não uma reprodução já testada.

### Composição e controles
- **Tela de leitura:** imagem central em área generosa, fundo tinta/papel neutro; menu de opções à direita, recolhível. No desktop, painel estreito lateral direito com título/volume/capítulo, progresso, seletor de capítulo, página e preferências. Botão para fixar (pin) ou recolher, opção de ocultar header; clique/toque no centro alterna a visibilidade se não estiver ampliando a imagem. Atalho e botão explícito sempre restauram menu, foco não some. A arte ocupa o espaço liberado sem saltar a página. No celular, menu é drawer/overlay com fechamento acessível, sem coluna espremendo a página.
- **Layouts:** single padrão mobile, double opcional desktop RTL (primeira à direita), continuous long (rolagem vertical) como extensão futura, continuous horizontal/wide se viável sem destruir a ordem do manga. Fit width, fit height, fit screen, tamanho original; controle de largura máxima/zoom e reset. Sempre preservar aspecto. Wide panorâmico marcado como folha única; não confundir com esticar.
- **Progresso:** indicador numérico e faixa segmentada discreta. Configurar posição (topo/base ou ocultar faixa, nunca remover controle de página acessível) e estilo (segmentos/linha). Scrubber arrastável à posição desejada com rótulo e leitura RTL consistente; teclado muda valor por setas/threshold, não depende de drag. Mostrar prévia de índice apenas sob interação, nunca preload total. Lembrar posição e preferências localmente.
- **Dupla/paridade:** primeira página narrativa ocupa direita; ajuste manual de offset (exibir primeira folha sozinha para alinhar a dupla da preferência), sem criar arquivos brancos nem mudar o manifesto. Quando a edição indicar singleton/spread, essas regras prevalecem. Alternância não deve pular página, inclusive após resize ou capítulo novo.
- **Configurações organizadas:** modo/direção (RTL canônico; se disponibilizar LTR como preferência de navegação, não inverter imagens ou ordem canônica), fit/zoom, posição e estilo do progresso, toque/zonas/cursor (hint opcional, invisível quando uso teclado), atalhos configuráveis sem conflitos, header/menu fixo ou recolhido, animação ativada/desativada/reduced motion. Tema escuro/claro na UI, jamais filtro sobre arte. Configurações avançadas de continuous horizontal, offset e keybinds vêm após MVP estável.
- **Estados:** loading atual com proporção reservada, próximo ainda carregando sem apagar o atual, erro/retry, manifesto inválido, edição desatualizada com recarregar, última página com voltar ao índice, sem login; indicador de conexão offline discreto, armazenamento local indisponível sem travar. Tela de biblioteca responsiva de capa/título por volume, estado não disponível e índice de capítulos. Não inventar datas ou previews de edições.

### Critérios adicionais para teste
Alternar sidebar pin/hide, centro toque, menu pelo teclado e zoom/drag em touch, orientação e alteração de layout, offset no primeiro par e em final ímpar, capítulos com capa/folha singular, progresso com mouse/teclado/touch, voltar/avançar browser, no-motion sem flicker. Verificar que nenhum botão fica fora da viewport 360 px e que painel aberto não encobre a posição da página ao ser recolhido. Teste de acessibilidade manual do drawer/foco/aria e atalhos; modo long se implementado deve virtualizar sem saltar página.

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
