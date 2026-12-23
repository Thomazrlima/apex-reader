# APEX Reader

Leitor web de mangá pensado para celular e desktop: navegação por capítulo, leitura simples ou dupla, direção configurável, modo contínuo, tela cheia e páginas visualmente fiéis à edição publicada.

> **[Leia APEX online](https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site)** — site público, com o Volume 1 completo e o Volume 2 em andamento. As edições aprovadas são publicadas separadamente do conteúdo de produção privado.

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

O código do leitor é público; o repositório editorial permanece privado. A versão pública utiliza o host atual do APEX Reader. O catálogo aprovado controla as atualizações, sem publicar provas ou rascunhos.

## Restrições inegociáveis
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
A distribuição atual usa o site público APEX Reader hospedado pelo serviço Sites. Cloudflare Pages estático gratuito e GitHub Pages gratuito foram avaliados como alternativas. A seleção de mídia por página deve equilibrar nitidez e orçamento sem publicar variantes pesadas redundantes.

## Executar localmente (protótipo)

Somente dados sintéticos, teste no computador local. Python 3.10+, Pillow com WebP e LittleCMS, Node.js para testes e jsonschema para teste integrado. Sem dependências web externas ou contratação de serviço.

```sh
cd frontend
python3 build-fixtures.py
node --test test/*.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Abra http://127.0.0.1:8080/ no próprio computador. Não exponha a porta a terceiros. O gerador cria apenas desenhos e textos sintéticos. As imagens geradas e manifesto de demonstração local não precisam ser versionados.

Veja [pipeline de preparo local](pipeline/README.md) para teste de imagens sintéticas e relatórios, e [checklist de privacidade](docs/local-release-checklist.md) antes de qualquer commit ou possível release. A documentação da fundação está integrada na main; as alterações passam por validação antes da publicação.

### Validação local

```sh
python3 scripts/check_public_tree.py
cd pipeline
python3 -m unittest -v test_assets.py
```

O smoke test independente `python3 scripts/verify_fixture_release.py <diretório-de-release-sintético>` valida o JSON Schema, dimensões, SHA-256 e soma física de bytes, além de rejeitar arquivos órfãos. Não constitui autorização de publicação. O teto obrigatório de 50 MB/volume e custo R$ 0 permanecem.
