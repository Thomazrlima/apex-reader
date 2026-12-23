# APEX Reader

Leitor web de mangá pensado para celular e desktop: navegação por volume e capítulo, leitura da direita para a esquerda e páginas visualmente fiéis à edição publicada.

> **Estado desta branch:** protótipo local de código com dados sintéticos. Não há edição real publicada, website ativo, deploy configurado ou autorização de release.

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

## Executar localmente (protótipo)

Somente dados sintéticos, teste no computador local. Python 3.10+, Pillow com WebP e LittleCMS, Node.js para testes e jsonschema para teste integrado. Sem dependências web externas ou contratação de serviço.

```sh
cd frontend
python3 build-fixtures.py
node --test test/*.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Abra http://127.0.0.1:8080/ no próprio computador. Não exponha a porta a terceiros. O gerador cria apenas desenhos e textos sintéticos. As imagens geradas e manifesto de demonstração local não precisam ser versionados.

Veja [pipeline de preparo local](pipeline/README.md) para teste de imagens sintéticas e relatórios, e [checklist de privacidade](docs/local-release-checklist.md) antes de qualquer commit ou possível release. A documentação da fundação permanece em outro PR; esta branch é derivada daquela para revisão incremental, sem merge automático.

### Validação local

```sh
python3 scripts/check_public_tree.py
cd pipeline
python3 -m unittest -v test_assets.py
```

O smoke test independente `python3 scripts/verify_fixture_release.py <diretório-de-release-sintético>` valida o JSON Schema, dimensões, SHA-256 e soma física de bytes, além de rejeitar arquivos órfãos. Não constitui autorização de publicação. O teto obrigatório de 50 MB/volume e custo R$ 0 permanecem.
