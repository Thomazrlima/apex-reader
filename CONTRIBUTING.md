# Contribuição

Este é o repositório público de planejamento/código do leitor, não o acervo do mangá. Antes de criar uma branch, leia [produto](docs/product.md), [arquitetura](docs/architecture.md) e [portão editorial](docs/media-pipeline.md).

- Criar branch pequena, com mudanças testáveis e descrição do que foi realmente verificado. Não fazer merge sem revisão solicitada.
- Somente dados sintéticos em issues, PRs, logs, exemplos, screenshots e testes. Nunca publicar manuscrito, arte inédita, provas, originais, scans de terceiros, endereços internos, nome/path de repositório privado, fotogramas de referência, credencial ou token. Não usar Git LFS, `.gitignore` ou branch como controle de privacidade.
- Não ativar GitHub Pages, CDN, PWA offline, integração com app externo, deploy de preview ou publicação automática sem autorização específica.
- Não importar dependências ou implementar durante etapa documental. Na etapa de implementação, instalar versão fixada, lockfile e atualizar README com passo de teste; validar dev e build local.
- Não alterar ordem, proporção, lettering, cor ou conteúdo da arte aprovada por decisão técnica de interface. Alterações editoriais exigem aprovação humana da edição e dos derivados.
- A licença de código e direitos do conteúdo serão definidos separadamente; este repositório público não concede uma licença sobre o mangá. Não incluir uma licença presumida para a obra.

Relate falhas por issue, sem anexar arquivos privados; quando necessário, trate evidências sensíveis por canal privado aprovado.

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
