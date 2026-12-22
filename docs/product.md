# Produto • visão e escopo

## Objetivo
Uma experiência de leitura web confortável e leve, com prioridade para a página ilustrada. O leitor não redesenha, corta, inverte ou modifica a edição; renderiza apenas os derivados aprovados para publicação. O aplicativo é separado da autoria e do acervo editorial.

## MVP proposto
1. Biblioteca de volumes e capítulos (capa, título, ordem, disponibilidade) alimentada pelo manifesto publicado. Abrir direto em uma página com URL compartilhável e voltar ao índice.
2. Página única em celular e opção de duas páginas em desktop, com leitura RTL de mangá. Capa, créditos e elementos marcados como singulares não são emparelhados artificialmente.
3. Avançar/recuar por botões, toque/deslize e teclado; seletor de página/capítulo, indicador de progresso sem contar a capa como página narrativa.
4. Modo ajuste ao quadro, zoom sem recorte destrutivo, fundo discreto e controle de animação. Retomar a última posição localmente; sem cadastro.
5. Menu lateral direito recolhível/fixável, controles de posição e estilo do progresso, scrubber acessível, preferências de fit/zoom. Modos continuous long/wide e offset avançado são incrementos após testar single/double.
6. Carregamento responsivo por tamanho, pequenas antecipações controladas, carregamento/error states e opção de tentar novamente. Sem tela vazia em URL inválida.

## Fora do MVP
Login, entrega paga, comentários, analytics de terceiros, loja, DRM, upload de originais, conversão dinâmica no navegador, servidor de autenticação, aplicativo nativo. PWA/offline completa é opcional, após validar o MVP e custo de armazenamento. Não há promessa de domínio próprio ou hospedagem escolhida.

## Critérios de aceite
- Conteúdo continua legível e na orientação original em telefone de 360 px, tablet e desktop; nenhuma página esticada ou espelhada.
- A ordem canônica do manifesto não depende da orientação do CSS; não há inversões, duplicações, páginas puladas ou pares atravessando limites editoriais.
- Usuário pode usar leitores de tela, teclado e navegação tátil sem depender de gestos ou animação. Foco visível, controles claros em pt-BR.
- Reabrir na mesma edição preserva a posição; se a página deixar de existir, voltar ao início do capítulo e informar.
- Uma publicação só pode ser construída a partir de uma lista autorizada; nenhum arquivo privado em `dist`, Git público ou preview. A liberação do site é uma decisão própria, não decorrência do merge de código.

## Restrições obrigatórias
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
- A liberação falha se o orçamento agregado exceder o teto. A qualidade (lettering, hachuras, cor) permanece critério editorial; se o teto só couber degradando a leitura, não publicar.
