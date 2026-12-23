# Protótipo local, sem publicação

Este estágio é uma prova de código, não uma edição real. A branch é derivada da fundação documental para que a revisão não misture requisitos e implementação. Não há configuração de deploy nem permissão para ativar Pages.

## Antes de executar
- Ambiente local, sem billing ou dependências de serviços remotos.
- Fixtures fictícias geradas por código, nenhuma mídia editorial, nenhum scan.
- Leia os comandos próprios de frontend e pipeline em seus READMEs.
- Nunca servir a raiz do projeto que contém arquivos privados. Servir apenas o diretório público sintético, loopback.
- Não executar release real sem autorização independente de publicação editorial.

## Antes de commitar
- Revisar diff e lista integral de arquivos, incluindo ignorados/adicionados à força, e testar `python3 scripts/check_public_tree.py`.
- Nenhum arquivo de arte real, arquivo mestre, PDF/ZIP, credencial, caminho privado, dados pessoais, token ou config de deploy.
- Testar frontend, esquema e fixture; validar ordenação, páginas singulares, zoom, persistência local, falhas de manifesto.
- Testar pipeline com dados sintéticos: hash, bytes físicos, ordem e teto decimal de 50.000.000 bytes por volume, incluindo assets auxiliares.
- Não publicar outputs gerados, nem configurar integração de deploy. Dados publicados somente após autorização de edição e destino.
- Registrar testes realmente executados e limitações, sem confundir prova local com produção.
- Se houver custo ou necessidade de billing, interromper e apresentar opção gratuita.

## Rollback futuro
Manter ponteiros/release manifest versionados; rollback somente após revisão e autorização, sem reverter a aprovação editorial implicitamente. Não prometer exclusão de cópias baixadas previamente.