# Testes e CI planejados

Nenhum workflow executável neste PR, nenhum deploy, nenhum conteúdo editorial real nos testes. Na implementação futura: `npm ci` com lockfile, verificação TypeScript/lint/format, testes unitários, testes de acessibilidade, build estático com fixtures e teste end-to-end no output. Definir versões após revisão. CI em PR e main **somente valida código/fixtures** com permissões mínimas de leitura, sem segredos de mídia, sem publicar previews externos nem disparar deploy. Uma pipeline de release separada somente depois de aprovação editorial e técnica, execução explícita.

## Matriz inicial
| Caso | Resultado exigido |
| --- | --- |
| Capa → duas páginas de história → página solta → outro capítulo → contracapa | Sem pares atravessando capítulo; ordem lógica RTL; capa/creditos singleton |
| Modo único ↔ duplo; resize/retrato/paisagem | ID atual preservado, nenhum salto nem duplicata |
| Touch/teclado, com e sem reduced motion | Próxima/anterior consistentes; nenhuma ação por engano durante zoom |
| Link direto e botão voltar | Abre página; inválido apresenta fallback sem tela branca |
| Retomar e edição atualizada | Recupera ID existente; caso removido, retorna ao capítulo e informa |
| Mídia 404, decode inválido, rede lenta ou offline | Retry, proporção e navegação preservadas; prefetch cancelado |
| Manifesto com traversal, URL externa, modo fixture no release ou arquivo ausente | Falha segura antes de distribuir |
| Arte com formato/width/height/hash inválidos ou página duplicada | Gate de release rejeita; não corrige silenciosamente |
| Foco, leitor de tela, zoom do navegador, contrastes | Controles operáveis e orientação clara, sem bloquear pinch |
| LCP/CLS/INP, bundle e memória | Medir e reportar versus metas; regressão bloqueia ou justifica decisão |
| Imagem de abertura (amostra sintética colorida) e PB | Cores, linhas, lettering e proporção não alterados pela UI |

## Ferramentas propostas
Unitários para navegação e manifesto, browser automation Playwright para end-to-end em Chromium/Firefox/WebKit, axe e revisão manual, Lighthouse/DevTools para perfil. Testar tanto ambiente dev quanto saída estática servida localmente no subpath. Fixtures sintéticas e schema no repo; não baixar ou importar edição privada em CI.

## Portões
- PR de implementação: testes no nível tocado, descrição de limitações, screenshot apenas sintético; sem arte real.
- Release: revisão humana de manifesto, checksum, output e autorização; nenhuma fonte privada/publicação automática. Auditar links/assets, rede e responsividade. Apenas após decisão de hospedar habilitar workflow de publicação, com aprovação separada e documentação de rollback.

Testes específicos do menu lateral pin/hide e centro toque (sem conflito com zoom), progresso arrastável com teclado equivalente, offset dupla sem quebra de ordem, fit/resize e alternância de motion. Gate manual e ameaça de previews documentados em [privacidade e release](privacy-release.md). Sem workflow executável ou site publicado neste PR.

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
