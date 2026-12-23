# Candidato integrado V2

Este draft consolida PR #11 (fundação/pipeline), #12 (capítulos/progresso), #13 (empacotamento aprovado), #14 (UI/fidelidade e acessibilidade), #15 (auditoria/guard/fontes). A integração parte do frontend final #14 e sobrepõe apenas os diffs de #15 em relação ao #11, sem conflito de paths; histórias mantidas por merge commit com ambos os pais. Main não alterada.

Correções adicionais: os testes de empacotamento que simulam frontend agora incluem as fontes WOFF2 licenciadas e OFL, somente via allowlist/hash. Teste local HTTP inclui os quatro assets de fonte e licença, confira hash via inventário e não faça upload de arquivos privados. `_headers` explicitamente restringe fontes e form-action, revalida raiz e manifesto, mantém cache imutável exclusivamente para imagem de nome hashado. O meta CSP no frontend é defesa adicional, não autenticação; teste de cabeçalhos em host real permanece separado.

Requisitos inegociáveis: R$0, <=50 MB decimais de mídia por volume, edição aprovada e destino autorizados separadamente. Nunca publicar fontes editoriais, prova, aprovação, ZIP, relatório privado, credenciais ou arte não autorizada no repositório público. Rodar guard staged antes de commit. Não utilizar URL obscura como proteção. Sem workflow/deploy/billing ativado ou merge de main neste candidato.

A validação é local com fixtures sintéticas; não substitui revisão visual/autorização final e não certifica a infraestrutura de hospedagem.
