# Backlog — ordem de trabalho futura

Milestone lógico MVP, não compromisso de prazo.

1. **P0 — contrato e gate de mídia:** schema, validação, fixtures sintéticas, regras fail-closed de direitos/release, IDs e paths.
2. **P0 — app estático e índice:** configurar TypeScript/vite e UI, roteamento estático, biblioteca com fixture, estados vazios/erros.
3. **P0 — navegação RTL:** página única e dupla, capa singleton, ordem de capítulos, gestos/teclado, modo zoom, URL e retomar.
4. **P1 — pipeline de qualidade/desempenho:** candidatos WebP/AVIF 2 tamanhos, revisão de lettering e hachuras, seleção responsiva, prefetch limitado e cache.
5. **P1 — testes/acessibilidade:** testes unitários e end-to-end com fixtures, browsers e telas, âncoras/reduced motion; CI validação sem publicação.
6. **P2 — avaliação de hospedagem e release:** medir tamanho/banda, revisar ADR, autorizar primeira edição e provedor, rollback; PWA opcional depois.

Dependências: 1 → 2 → 3 → 4/5 → 6. Não iniciar transferência de edição real ou habilitar deploy antes da aprovação editorial específica. Documentação não equivale a código implementado.

## Issues de implementação

1. [#1 Contrato e gate de publicação](https://github.com/Thomazrlima/apex-reader/issues/1)
2. [#2 App estático e biblioteca](https://github.com/Thomazrlima/apex-reader/issues/2)
3. [#3 Leitor RTL e progresso](https://github.com/Thomazrlima/apex-reader/issues/3)
4. [#4 Derivados e performance](https://github.com/Thomazrlima/apex-reader/issues/4)
5. [#5 Testes e acessibilidade](https://github.com/Thomazrlima/apex-reader/issues/5)
6. [#6 Hospedagem/release](https://github.com/Thomazrlima/apex-reader/issues/6)

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
