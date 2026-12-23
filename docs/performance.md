# Desempenho e qualidade de leitura

## Metas iniciais (a medir)
- LCP ≤2,5 s, INP ≤200 ms e CLS ≤0,1 no percentil 75 como alvos quando houver dados; antes disso, Lighthouse/DevTools em celular simulado e teste real. Medir tela índice e leitor separadamente, cache frio/quente. Não declarar aprovado só porque compilou.
- JavaScript inicial comprimido ≤150 kB como orçamento proposto; CSS ≤30 kB. Sem fonte remota pesada ou biblioteca de animação grande sem justificar. Separar componentes que só são usados no índice/leitor.
- Imagem móvel objetivo inicial 200–450 kB, detalhada 400–900 kB; texto/hachura legível é obrigatório juntamente com o teto agregado; caso não coexistam, bloquear publicação. Reportar exceções, nunca reduzir excessivamente ou ampliar original. Capa/abertura colorida podem exigir mais.
- Asset do quadro atual prioritário, tamanhos explícitos para evitar deslocamento. Usar `picture` / `srcset` / `sizes` somente se a publicação tiver variantes necessárias dentro do orçamento; preload inicial apenas o que realmente aparece, não todo volume.
- Prefetch próximo grupo somente quando o atual carregou; máximo 1 grupo (1–2 folhas), cancelável e desativado em economizador de dados/rede lenta; limitar imagens decodificadas em memória a atual, anterior e próxima. Thumb lazy, vídeo/efeito não obrigatório. Se a conexão falha, manter página atual visível, permitir retry.
- Cache: nomes imutáveis por hash, manifesto versionado com revalidação; política específica do provedor depois do ADR. Respeitar updates e oferecer recarregar edição se mudou. PWA opcional futura: opt-in de offline, quota/remoção e recuperação; cache apenas arte pública autorizada, sem pré-cache de edições não selecionadas.

## QA
Dispositivo intermediário + Chromium Android, Safari iOS, Firefox desktop. Testar 360×800, 390×844, 768×1024, 1280×720 e 1920×1080; DPR 1/2/3, rotação, modo alto contraste/reduced motion, simulação de 4G e offline. Registrar versão do browser, rede, cache, assets e tempos. Comparar codecs nos mesmos crops; aprovar diferenças à vista. Nunca publicar dados de diagnóstico com conteúdo privado.

Referências: [MDN picture](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture), [Web Vitals](https://web.dev/articles/vitals), [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).

## Ensaio local agregado e limites da estimativa
WebP q90 nativo apresentou média 597 kB e versão econômica 850 px 425 kB; ver [metodologia e métricas agregadas](media-pipeline.md#referência-de-quantificação-local-agregada). Em uma conexão nominal de 5 Mbps ou 10 Mbps, 597 kB × 8 ≈ 4,78 Mbit, isto é ≈0,96 s / 0,48 s de transferência ideal por página; 425 kB ≈0,68 s / 0,34 s. Acrescentar RTT, DNS/TLS, protocolos, congestionamento, decode e hardware. Não são medições reais de rede/CDN. O teste futuro compara carregamento frio/quente de ambos formatos e tamanhos, no leitor integral.

## Orçamento agregado obrigatório
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
WebP q90 nativo em 100 páginas hipotéticas ≈59,7 MB: excede o teto. WebP q90 850 px ≈42,5 MB: deixa 7,5 MB para outras imagens. q85 nativo ≈50 MB sem margem. O mix adaptativo q85–90/850 px é uma estratégia de revisão e não um resultado garantido. Medir bytes físicos e QA de letra, hachuras e cor, falhar CI acima de 50 MB. Zoom na variante web publicada, não em original privado. Sem duplicar automaticamente mídia nativa/econômica/lossless.
