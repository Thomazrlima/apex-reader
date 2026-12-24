# APEX Reader — protótipo offline
Requer apenas um servidor HTTP estático, sem dependências do navegador:
`python3 -m http.server 8080 --bind 127.0.0.1` neste diretório → http://localhost:8080/.
`node --test test/*.test.mjs` testa o modelo. Antes de abrir o protótipo ou executar os testes, gere as imagens e o manifesto sintéticos (usa Pillow): `python3 build-fixtures.py`.
Todas as imagens são deliberadamente sintéticas. Nenhuma fonte remota, anúncio, conta, telemetria ou integração MangaDex. Funciona sem internet com servidor local; não instala service worker/PWA. As URLs de edição profunda usam fragmentos, e as preferências/progresso ficam no navegador.
Manifesto usa schemaVersion 1 e os campos da PR #7. Os PNGs do exemplo são arte geométrica fictícia e seus hashes são gerados em build-fixtures.py, não por assets reais. Layout single/double RTL/LTR/vertical, editoriais e aberturas isolados, offset por capítulo, preferências APEX e erros com retry. O leitor vertical é adequado à fixture; arquivos grandes exigem janela de virtualização e um teste físico real. Produção deve acrescentar revisão de acessibilidade, CI de mídia, políticas de assets oficiais e implementação de arquivo offline persistente.


## Smoke visual opcional
Com as fixtures geradas e Playwright + Chromium instalados **para desenvolvimento**, rode `node test/browser-smoke.mjs` a partir desta pasta. Se usar um binário já instalado, configure `APEX_CHROMIUM_PATH`. Não acrescente Playwright ao runtime. O teste abre apenas `127.0.0.1`, gera seis PNGs sanitizados em `.smoke-output/` e não publica nada. Não envie esses PNGs ao Git. Verifica a RTL em coordenadas reais, foco e Escape, modal, tema, progresso de edição e modo vertical. Resta testar gesto físico, pin/rotação, zoom e leitor de tela no dispositivo.


## Navegação contínua
Abra **Ajustes** durante a leitura para trocar de capítulo ou volume, sem voltar à biblioteca. A física simples/dupla continua seguindo todas as folhas (inclusive capas e editoriais); o atalho de capítulo volta ao começo do capítulo selecionado. Ir para outro volume retoma o marcador dele, se houver. O botão **Copiar link desta página** mantém o fragmento volume/folha e o modo da edição; quando a área de transferência estiver indisponível, o campo selecionável oferece uma cópia manual.

O manifesto sintético (dois volumes com as mesmas dez ilustrações deliberadamente fictícias) abre por padrão. Uma edição local autorizada pode ser empacotada com `manifest.json` no mesmo diretório e aberta por `index.html?edition=published`. O manifesto deve declarar `mode: "published"`; não há fallback automático para uma edição ou URL desconhecida.

### Continuidade entre revisões
Mantenha IDs do volume, capítulo e folha estáveis quando trocar capa ou exportar novamente. Mantenha o `editionId` estável ou declare `progressId` estável antes de começar a distribuir revisões; use `releaseId` para identificar o build, não para guardar leitura. Marcadores armazenam capítulo e folha. Links novos incluem o capítulo, mas links antigos de dois segmentos ainda abrem. Se uma folha sumir, o leitor mostra um aviso, recupera começo do capítulo quando consegue e não grava a recuperação como progresso sem nova navegação.

## Interface de referência
A organização recupera o painel à direita e o diálogo escuro segmentado das capturas publicadas do MangaDex, com HTML/CSS próprio e marca APEX. O centro da imagem alterna o menu; as laterais avançam/voltam conforme a direção, sem interferir no zoom. O seletor rápido do painel percorre os modos. A disposição mobile é uma adaptação responsiva, não reprodução pixel a pixel verificada do MangaDex atual.
Para empacotar branding privado sem rastrear nenhum ativo neste repo, configure `src` nos slots `[data-brand-image]`, remova `hidden` desses slots e esconda o `[data-brand-fallback]` irmão. Sem configuração, o APEX textual permanece visível e não dispara nenhuma requisição extra.

### Direção padrão
A interface começa em esquerda → direita. Preferências antigas herdavam RTL automaticamente, portanto a atualização muda apenas a direção (uma única vez); outras preferências continuam. Pode escolher RTL novamente em **Configurações do leitor → Layout de página**, e essa escolha é lembrada. A direção altera navegação e disposição de pares, nunca a ordem física, conteúdo das folhas ou sequência interna dos quadros.

## Catálogo de capítulos
A lista agrupa os capítulos em volumes inteiros, com no máximo dois volumes por página. Busca e ordem das entradas respeitam a mesma paginação, sem dividir um volume entre páginas nem alterar a leitura.
