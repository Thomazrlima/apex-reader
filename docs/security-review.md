# Revisão de segurança e privacidade do Reader

Escopo: revisão estática do frontend draft #14 e empacotadores #11/#12/#13, testes exclusivamente locais com fixtures sintéticas. Não é pentest do serviço de hospedagem nem garantia de ausência de vulnerabilidades.

| Severidade / evidência | Achado | Mitigação |
| --- | --- | --- |
| Média, reproduzida | Guard de Git anterior verificava nomes e working tree, não blobs indexados; aceitou quatro amostras sintéticas de metadados privados, segredo fictício e binário renomeado. | Novo scanner do índice, não do working tree; rejeita caminhos, blobs não regulares, binários não aprovados, tamanho e padrões comuns de credencial. Não imprime conteúdo. Ignore adicional para approvals/relatórios. |
| Média, risco condicional | Arte pública dependeria do isolamento do destino. `mode: published` não autentica o usuário. | Dist real isolado, pins do bundle, aprovação humana independente; nunca tratar URL obscura ou CSP como autenticação. |
| Baixa, reproduzida | Validator JS aceita dimensão absurdamente grande em manifesto válido; pode prejudicar layout/recursos se manifesto comprometido. | Empacotador confere dimensão real; recomenda-se limite de dimensões/quantidade no frontend. |
| Baixa, regressão comprovada | CSS novo referencia fontes WOFF2 locais, mas ambos empacotadores anteriores copiavam exclusivamente quatro arquivos de app. | Allowlist de fontes exatas e licença OFL por Git blob hash; nenhum binário genérico permitido. |
| Baixa, hipótese | Manifesto JS permite path relativo de imagem fora de media/volume e não garante soma física global. | Packager restringe paths, volume, hash, bytes; reforçar matcher do frontend após revisão semântica. |
| Boas práticas | CSP, anti-framing e cache de assets dependem do host aplicar _headers; não verificado em navegador/host. | Validar cabeçalhos reais, controle de acesso e cache. Meta CSP de defesa adicional pode usar default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'. Não usar frame-ancestors no meta (deve ser cabeçalho). Testar em browser antes de ativar. |

## Verificação

- Sete paths de manifesto maliciosos recusados pelo modelo JS (traversal, percent-encoding, URL externa, scheme, SVG e query).
- Revisão dos sinks: criação DOM/textContent, imagem via path restrito, sem innerHTML/eval identificados no snapshot; texto hostil é permitido como dados, não renderizado como HTML. Browser/DOM real não executado.
- JSON Schema e limite físico de mídia são aplicados pelo empacotamento, não apenas interface. LocalStorage contém preferências e marcadores, não credenciais. Validar tipos de valores armazenados e limites de manifesto continua recomendável.
- Frontend não usa dependências JS remotas; Python usa Pillow e jsonschema. Versões/avisos atuais de dependências devem ser checados no ambiente final, sem afirmar ausência de CVEs pela leitura de código.
- Scan de 62 blobs únicos nos snapshots PR13/14 não identificou padrões de credenciais nem raster/PDF/ZIP; quatro WOFF2 foram conferidos contra hashes publicados no draft e licença colocada na allowlist. Não é varredura do histórico inteiro nem prova de segredo ausente.
- 5 testes novos de scanner + 3 de fonte + 10 testes de empacotamento fixture passaram. HTTP local somente. A reexecução da suíte de preparação real foi bloqueada pelo próprio guard de checkout da máquina de teste; não foi contornado. Nenhum arquivo editorial real utilizado, nenhuma alteração de frontend/deploy.

## Operação

Execute `python3 scripts/check_public_tree.py` após stage e antes de cada commit; o scanner não é detector universal de segredos e não substitui revisão do diff, aprovação editorial e política de destino. Arquivos renomeados contendo imagens/textos editoriais não são todos detectáveis automaticamente. A fonte licenciada é uma exceção estreita por caminho e hash; mudanças exigem nova revisão e atualização dos pins.
