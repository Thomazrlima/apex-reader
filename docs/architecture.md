# Arquitetura proposta

## Separação de responsabilidades
Cliente estático com HTML/CSS/TypeScript. Proposta inicial: Vite + React (avaliar Preact/JS sem framework se orçamento do bundle exigir). Não fixar versões até a implementação e o teste de dependências; não há `package.json` nesta fase.

```
Entradas privadas e originais (fora deste repositório)
     │ exportação seletiva com autorização + revisão humana
     ▼
Derivados verificados e manifesto de uma edição autorizada
     │ build local/isolado; nenhuma credencial no front-end
     ▼
Site estático: índice → reader state → mídia responsiva
     │
      armazenamento local opcional somente das preferências
```

- **Manifesto:** versionado, explícito, com IDs estáveis e ordem de leitura, dimensões e variantes. Validar schema e regras semânticas na etapa de build; no runtime, tratar erros sem carregar paths arbitrários.
- **Estado de navegação:** funções puras de seleção de página, capítulo, modo único/duplo, agrupamento de spreads e limites. Índice lógico crescente independente de CSS RTL e da disposição física. O identificador da página ancora URL, progresso e reabertura.
- **Apresentação:** componentes biblioteca, toolbar, leitor, página/thumbnail e estados erro/loading. A camada visual não altera a ordem lógica ou dados do manifesto.
- **Mídia:** adaptador seleciona candidatos responsivos, decodifica e reserva proporção; cache/preload limitado, cancela obsoletos. Somente caminhos relativos a uma origem de publicação aprovada; não acessar acervo privado do browser.
- **Persistência local:** preferências e posição por versão/volume; não armazenar PII, tokens, nem todo o catálogo. Falha de localStorage não trava leitura.
- **Roteamento:** hash routing como opção portátil em subcaminho estático (exemplo fictício `#/v/demo/c/demo/p/p01`); URL inválida retorna índice com mensagem. Sem 404 dependente de rewrite de servidor. Links e assets via base configurável, nunca assumir raiz de domínio.
- **Deploy:** build estático e independente de provedor; ADR ainda proposto. Nenhum workflow ou publicação automática neste PR.

## Estrutura prevista
`src/` aplicação futura; `src/domain/` navegação e paginação; `src/ui/` componentes; `src/media/` políticas de imagem e cache; `src/storage/` posição e preferências; `assets/schema/` contrato JSON; `assets/examples/` fixtures sintéticas; `scripts/` validação/build a implementar; `tests/` planos e fixtures.

## Estado conceitual
`{ editionId, volumeId, pageId, layoutMode, motionPreference, zoomMode }`. O leitor resolve o chapter associado via manifesto. A página tem ID e ordinal absoluto; `displayNumber` é rótulo editorial independente. Na troca mobile↔desktop, página atualmente ativa continua visível no grupo novo. Em modo duplo, “próxima” avança para o próximo grupo, não duas posições às cegas.

## Segurança
Nenhum segredo ou URL de fonte privada no browser, bundle ou manifesto. Inputs tratados como dados, não HTML; rejeitar esquemas e traversal; política de dependências mínima, CSP compatível com o provedor posteriormente. Publicar assets significa torná-los acessíveis publicamente; cache/offline não é DRM. Não colocar obras inéditas no Git público por acreditar que `.gitignore` ou branch as protegem.

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
