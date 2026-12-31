<div align="center">

  <a href="https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site">
    <img src="https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site/apex-brand.svg" alt="APEX" width="400">
  </a>

  <br>

  <sub><strong>L E I T O R &nbsp; D I G I T A L</strong></sub>

  <br><br>

  **[COMECE A LER APEX](https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site)**

  Mangá brasileiro independente de **Thomaz Lima**.

  Recife, 2004 &nbsp;·&nbsp; Automobilismo &nbsp;·&nbsp; Esporte &nbsp;·&nbsp; Drama

  <sub>Volume 1 completo &nbsp; · &nbsp; Volume 2 em andamento &nbsp; · &nbsp; 6 idiomas</sub>

</div>

---

## Trailer

<p align="center">
  <a href="https://raw.githubusercontent.com/Thomazrlima/apex-reader/public-media-trailer/trailer/apex-trailer.mp4">
    <img src="https://raw.githubusercontent.com/Thomazrlima/apex-reader/public-media-trailer/trailer/apex-trailer-previa.webp" alt="Trailer do APEX: corridas do mangá em movimento e o leitor em uso" width="480">
  </a>
  <br><a href="https://raw.githubusercontent.com/Thomazrlima/apex-reader/public-media-trailer/trailer/apex-trailer.mp4"><strong>▶ Baixar o trailer com som (45 s, 9 MB)</strong></a>
</p>

## A história

Francisco Serra tem doze anos e passa os sábados no kartódromo onde o pai trabalha. Enquanto os outros garotos treinam, ele ajuda a varrer os boxes. Um kart antigo, o 53, lhe dá a primeira chance de entrar na pista.

Entre a escola, a família e o custo de uma volta, aprender a correr significa muito mais do que baixar o cronômetro.

**APEX** é uma história sobre o automobilismo de fim de semana e as pessoas que tornam uma corrida possível.

<p align="center">
  <a href="https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site">
    <img src="https://raw.githubusercontent.com/Thomazrlima/Thomazrlima.github.io/cae4d5b6898996bd3087696d687baa1d1673a774/images/projects/apex-screen.webp" alt="Estante do APEX Reader em execução, com a capa e a lista de capítulos" width="800">
  </a>
  <br><sub>Captura real do leitor público, já publicada no portfólio. O arquivo está no repositório público do portfólio, não neste acervo de código.</sub>
</p>

## Edições disponíveis

| Volume | Estado | Folhas publicadas |
| :--- | :--- | ---: |
| 01 | Completo | 102 |
| 02 | Em andamento | 7 |

A edição pública atual reúne **109 folhas**, sendo 101 narrativas. Além do português do Brasil, o leitor disponibiliza **English**, **Français**, **Español (Latino)**, **Português (Portugal)** e **日本語**.

A arte-base permanece a mesma: o leitor usa somente a camada de tradução do idioma escolhido. O limite é de 50 MB para a mídia-base e 60 MB por volume para a base mais a camada selecionada; originais e fontes editoriais permanecem privados.

## Uma leitura feita para o mangá

O APEX Reader é o leitor digital oficial da obra. Sua interface prioriza a página, preservando a proporção da arte e deixando a navegação em segundo plano.

| Leitura | Experiência |
| :--- | :--- |
| **Capítulos** | Estante, busca e progressão por capítulo, incluindo capas e folhas editoriais nos pontos correspondentes. |
| **Layout** | Página única, página dupla, faixa vertical ou horizontal; direção configurável. |
| **Celular** | Leitura contínua em tela cheia, zoom e controles compactos. |
| **Desktop** | Navegação por teclado, ajustes de imagem e painel lateral. |
| **Preferências** | Temas, animações opcionais e retomada de leitura no próprio navegador. |
| **Links diretos** | Abra a obra ou retome uma página pelo endereço de leitura. |

Não é necessário criar conta para ler. O progresso, a marcação de obra salva e as preferências são armazenados localmente no navegador. Comece a leitura no [leitor oficial](https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site).

> A direção de leitura é configurável; não é necessário espelhar a arte. As páginas preservam a ordem narrativa da edição.

### Atalhos de leitura

| Tecla | Ação |
| :--- | :--- |
| `←` / `→` | Navegar conforme a direção selecionada |
| `Page Up` / `Page Down` | Página anterior / próxima |
| `Home` / `End` | Início / fim do capítulo |
| `M` | Abrir ou fechar ajustes |
| `Esc` | Fechar painel, ajustes ou ampliação |

## Projeto técnico

O leitor usa HTML, CSS e JavaScript nativos. A organização das páginas é definida por um manifesto; o pipeline local em Python prepara arquivos WebP e verifica dimensões, identidade, ordem e orçamento de distribuição.

| Camada | Responsabilidade |
| :--- | :--- |
| [Interface](frontend/README.md) | Biblioteca, leitor responsivo e acessibilidade |
| [Modelo](frontend/reader-model.mjs) | Ordem das páginas, capítulos, marcadores e navegação |
| [Pipeline](pipeline/README.md) | Preparação e validação de mídia |
| [Manifesto](assets/schema/manifest.schema.json) | Contrato estrutural da edição |
| [Testes](docs/testing-ci.md) | Verificação do modelo, empacotamento e regressões |

O código do leitor é público. Este repositório não distribui originais do mangá, roteiros editoriais ou provas ainda não aprovadas.

### Compromissos de distribuição

- Hospedagem e distribuição com objetivo de **R$ 0**, sem ativar cobrança automática.
- No máximo **50 MB decimais (50.000.000 bytes) da mídia-base por volume**, incluindo capas, editoriais, contracapas, thumbnails e variantes. A base mais a camada de um idioma tem teto de 60 MB, conforme a decisão posterior de localização.
- Preservação dos originais e publicação somente da edição autorizada.
- Qualidade visual e navegação rápida, sem substituir a verificação editorial pela compressão ou pelo teste automatizado.

A oferta gratuita de hospedagem pode mudar. Consulte a [decisão de arquitetura](docs/adr/0001-hosting.md) e a [comparação de alternativas](docs/hosting-comparison.md).

## Executar localmente

O protótipo usa dados e imagens **sintéticos**, não as páginas do mangá.

Requisitos: Python 3.10+, Pillow com suporte a WebP e LittleCMS, Node.js e `jsonschema` para a validação integrada.

```sh
git clone https://github.com/Thomazrlima/apex-reader.git
cd apex-reader/frontend
python3 build-fixtures.py
node --test test/*.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Abra [http://127.0.0.1:8080/](http://127.0.0.1:8080/) no próprio computador. Não exponha a porta publicamente.

Para verificar a mídia e o repositório, execute a partir da raiz:

```sh
python3 scripts/check_public_tree.py
python3 -m unittest discover -s pipeline -p 'test_*.py'
python3 -m unittest discover -s scripts -p 'test_*.py'
```

Veja o [guia de testes](docs/testing-ci.md) para o smoke visual e o verificador de releases sintéticas. Essas verificações não autorizam por si só nenhuma publicação.

## Documentação

<details>
<summary><strong>Produto, engenharia e publicação</strong></summary>

- [Decisões de arquitetura e publicação V23](docs/current-release-decisions.md).
- [Visão do produto](docs/product.md) e [roadmap](docs/roadmap.md).
- [Arquitetura](docs/architecture.md) e [decisão de hospedagem](docs/adr/0001-hosting.md).
- [Interface e acessibilidade](docs/ui-reader.md).
- [Pipeline de imagens](docs/media-pipeline.md) e [desempenho](docs/performance.md).
- [Manifesto de exemplo fictício](assets/examples/manifest.fixture.json).
- [Testes e CI](docs/testing-ci.md).
- [Privacidade](docs/privacy-release.md) e [checklist local de publicação](docs/local-release-checklist.md).
- [Contribuição e proteção do conteúdo](CONTRIBUTING.md).

</details>

## Referências

Documentação técnica que orienta a implementação, sem indicação de afiliação ou certificação.

| Referência | Aplicação |
| :--- | :--- |
| [W3C · WCAG 2.2 — referência rápida](https://www.w3.org/WAI/WCAG22/quickref/) | Contraste, foco visível, operação por teclado e acessibilidade. |
| [MDN · HTMLDialogElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement) | Diálogos e menus modais. |
| [Google for Developers · WebP](https://developers.google.com/speed/webp/) | Formato de distribuição de imagens e equilíbrio entre nitidez e tamanho. |
| [JSON Schema](https://json-schema.org/) | Validação estrutural do contrato de dados da edição. |

---

<div align="center">

  <a href="https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site"><strong>LEIA APEX</strong></a>

  <br>

  <sub>Roteiro e concepção: Thomaz Rodrigues Lima &nbsp; · &nbsp; Recife &nbsp; · &nbsp; 2026</sub>

</div>

## Formatos de produção

As páginas narrativas aprovadas e as imagens sintéticas de teste usam WebP. Mantenha os documentos editoriais em Markdown. PNG continua disponível para capas e fontes legadas. PDFs de leitura são exportações opcionais. Nunca inclua obras privadas nos testes ou neste repositório.
