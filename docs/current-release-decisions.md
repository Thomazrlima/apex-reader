# Decisões vigentes — leitor público (V23)

**Status:** edição publicada com autorização editorial explícita; este registro atualiza decisões que estavam marcadas como propostas nos documentos iniciais. Não é uma autorização automática para novos releases.

## Arquitetura e operação

- A implementação adotou HTML, CSS e JavaScript nativos em módulos ES em vez de TypeScript/React/Vite. Não existe dependência de framework, npm no runtime, backend, login, CDN de terceiros ou lockfile de dependências de frontend; os próprios arquivos estáticos constituem a distribuição. A escolha reduz código, instalação e cadeia de dependências.
- O leitor opera na mesma origem, com índice e capítulos derivados do manifesto, recuperação de links desatualizados, progresso/preferências locais, modos único/duplo/vertical/horizontal e direção selecionável. LTR é o padrão solicitado posteriormente; RTL permanece opção sem espelhar arte.
- O código público está separado do acervo editorial privado. Nenhuma ação de CI deve consultar o acervo. Assets públicos são derivados explicitamente autorizados, não os originais.
- Hospedagem vigente: [APEX Reader](https://apex-reader-demo-thomaz.admirablepeacock64.chatgpt.site), por Sites. A recomendação preliminar Cloudflare Pages estático e a alternativa GitHub Pages do [ADR inicial](adr/0001-hosting.md) ficam como alternativas, não serviços contratados. A operação corrente não exige contratação adicional, domínio pago, R2, billing ou automação de recarga. Se houver mudança de termos/cota/custo, parar e reavaliar uma alternativa gratuita com o autor; não prometer gratuidade permanente.

## Orçamento, localização e validação

- O schema do manifesto original mantém `assetBudgetBytes=50000000` por volume e total verificado de paths de base únicos. Os derivados de base da V23 somam 49.791.226 bytes (V1) e 2.670.272 bytes (V2), incluindo folhas editoriais.
- As traduções publicadas posteriormente usam camadas WebP transparentes, lossless e opcionais. O manifesto português-base permanece intacto. Para cada idioma selecionado, o limite adicional aprovado é **60.000.000 bytes por volume de base + camada daquele idioma**, aferido nos arquivos físicos. Não reinterpretar esse teto como autorização de 60 MB para a base: o limite inicial de 50 MB continua válido.
- Verificação V23: 109 folhas físicas, 101 narrativas, cinco catálogos de localização além do PT-BR. A auditoria verificou 545 entradas de localização, das quais 426 overlays e 119 folhas preservadas; catálogo, versão, dimensões, hashes, ausência de arquivo órfão e orçamento por volume/idioma foram conferidos antes da publicação. Os cinco escopos ficaram abaixo dos respectivos tetos. O runtime baixa somente a camada do idioma selecionado, sem carregar masters privados.
- Derivados de base são escolhidos pela revisão visual de lettering/hachura/cor e medição de tamanho; evitar variantes redundantes. O zoom conserva proporção e usa a melhor variante web aprovada. O ensaio inicial WebP/AVIF está documentado em [pipeline de mídia](media-pipeline.md); o release não oferece fallback redundante quando não há ganho de qualidade.
- A publicação continua sendo manual: aprovação editorial do conteúdo e da distribuição, whitelist, empacotamento, hashes e orçamento, revisão visual e smoke real do site. Guardar manifesto/artefato anterior para rollback autorizado, com os mesmos gates; não restaurar versões sem aprovação. Nenhum workflow de deploy.

## CI e escopo

O workflow `.github/workflows/reader-validation.yml` verifica somente código e fixtures sintéticas com token de leitura, runner público padrão, timeout e sem upload de artefatos ou deploy. A sequência executa a guarda de árvore pública, criação de fixture, testes Node e testes Python de mídia/empacotamento. Nenhuma credencial do acervo editorial é necessária.

Os testes automatizados cobrem schema/validação semântica, navegação e agrupamentos, IDs, paths, orçamento, rejeição de fixture em release, hashes, arquivos extras, autorização e empacotamento. QA de browser real é uma etapa separada; ver [matriz de testes](testing-ci.md). A validação do material autorizado não é delegada a CI pública.

Ainda pendentes como refinamentos: tratamento explícito de Data Saver/rede lenta no prefetch e medição sistemática fria/quente em navegador; cobertura automatizada de acessibilidade além da matriz de smoke. Estes pontos não estão declarados implementados por este documento.
