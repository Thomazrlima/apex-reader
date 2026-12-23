# APEX Reader — protótipo offline
Requer apenas um servidor HTTP estático, sem dependências do navegador:
`python3 -m http.server 8080 --bind 127.0.0.1` neste diretório → http://localhost:8080/.
`node --test test/*.test.mjs` testa o modelo. Antes de abrir o protótipo ou executar os testes, gere as imagens e o manifesto sintéticos (usa Pillow): `python3 build-fixtures.py`.
Todas as imagens são deliberadamente sintéticas. Nenhuma fonte remota, anúncio, conta, telemetria ou integração MangaDex. Funciona sem internet com servidor local; não instala service worker/PWA. As URLs de edição profunda usam fragmentos, e as preferências/progresso ficam no navegador.
Manifesto usa schemaVersion 1 e os campos da PR #7. Os PNGs do exemplo são arte geométrica fictícia e seus hashes são gerados em build-fixtures.py, não por assets reais. Layout single/double RTL/LTR/vertical, editoriais e aberturas isolados, offset por capítulo, preferências APEX e erros com retry. O leitor vertical é adequado à fixture; arquivos grandes exigem janela de virtualização e um teste físico real. Produção deve acrescentar revisão de acessibilidade, CI de mídia, políticas de assets oficiais e implementação de arquivo offline persistente.


## Smoke visual opcional
Com as fixtures geradas e Playwright + Chromium instalados **para desenvolvimento**, rode `node test/browser-smoke.mjs` a partir desta pasta. Se usar um binário já instalado, configure `APEX_CHROMIUM_PATH`. Não acrescente Playwright ao runtime. O teste abre apenas `127.0.0.1`, gera seis PNGs sanitizados em `.smoke-output/` e não publica nada. Não envie esses PNGs ao Git. Verifica a RTL em coordenadas reais, foco e Escape, modal, tema, progresso de edição e modo vertical. Resta testar gesto físico, pin/rotação, zoom e leitor de tela no dispositivo.
