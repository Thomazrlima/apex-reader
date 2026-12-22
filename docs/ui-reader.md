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
