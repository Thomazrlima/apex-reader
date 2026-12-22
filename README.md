# APEX Reader

Leitor web de mangá pensado para celular e desktop: navegação por volume e capítulo, leitura da direita para a esquerda e páginas visualmente fiéis à edição publicada.

> **Estado:** planejamento. Este repositório público ainda não contém leitor implementado, conteúdo editorial publicado, arquivos de uma edição real ou website ativo. Os exemplos são sintéticos. Não há deploy configurado.

## Documentação da fundação

- [Produto, escopo e critérios de aceite](docs/product.md)
- [Arquitetura proposta](docs/architecture.md)
- [Experiência de leitura e acessibilidade](docs/ui-reader.md)
- [Pipeline de imagens e publicação autorizada](docs/media-pipeline.md)
- [Desempenho, cache e qualidade](docs/performance.md)
- [Plano de testes e CI](docs/testing-ci.md)
- [ADR de hospedagem estática/CDN](docs/adr/0001-hosting.md)
- [Comparação de hospedagens gratuitas e projeção de tráfego](docs/hosting-comparison.md)
- [Privacidade, ameaças e release manual](docs/privacy-release.md)
- [Backlog e ordem de implementação](docs/roadmap.md)
- [Contrato do manifesto](assets/schema/manifest.schema.json) e [exemplo fictício](assets/examples/manifest.fixture.json)
- [Contribuição e proteção de conteúdo](CONTRIBUTING.md)

A implementação e qualquer publicação de conteúdo dependem de autorização separada. A escolha de hospedagem permanece aberta.

## Restrições inegociáveis
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Cloudflare Pages estático gratuito (site e mídia na mesma origem) é a recomendação; GitHub Pages gratuito é alternativa. A seleção de mídia por página deve equilibrar nitidez e orçamento sem publicar variantes pesadas redundantes.
