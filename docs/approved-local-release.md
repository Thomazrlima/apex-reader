# Preparação privada de edição aprovada

O comando não publica. Recebe ZIPs ou diretórios previamente aprovados, uma lista de identidades/pins, e código frontend revisado. A preparação tem autorização distinta da autorização de distribuição pública. Não grave a lista de aprovação, os ZIPs, as imagens ou a saída em um repositório. Não habilite Pages, R2, billing, checkout ou domínio pago.

## Contrato do operador (exemplo fictício)

A lista privada de aprovação é JSON com os seguintes campos: `editionId` (identidade da união), `volumes` em ordem crescente, cada entrada com `volumeId`, `ordinal`, `sourceEditionId`, `manifestSha256` e `bundleSha256` (null somente para diretório, SHA-256 do ZIP nos demais casos). Os hashes devem vir da revisão editorial dos insumos, não de um arquivo desconhecido. O registro de pins não é assinatura eletrônica nem substitui aprovação humana. Use apenas bundles indicados expressamente pelo autor. Cada bundle contém um volume published, manifesto na raiz e assets WebP relativos em media/<volume>/...; metadados privados conhecidos são descartados sem serem lidos. Arquivo extra desconhecido reprova o pacote.

```sh
python3 scripts/package_approved.py \
  --frontend frontend \
  --approval /caminho-privado/approval.json \
  --bundle /caminho-privado/volume-01.zip \
  --bundle /caminho-privado/volume-02.zip \
  --output /tmp/apex-approved-private \
  --acknowledge prepare-approved-local-only
```

O diretório de saída precisa estar fora de qualquer checkout Git e com permissão 0700. O diretório imutável recebe ID determinístico calculado por inventário de hashes, `manifest.json`, `release.json` e arquivos estáticos explícitos. Nenhum original, relatório de procedência, aprovação, ZIP, scan ou informação de caminho de origem é copiado. Nunca servir a pasta de trabalho inteira; somente o dist exato e apenas localmente, loopback. No frontend do candidato integrado, troca-se exclusivamente o fetch fixo do manifesto fictício pelo real; no frontend novo reconhecido, a escolha de modo publicado é fixada explicitamente no build. Se o frontend mudar fora desses contratos, a ferramenta falha até revisar o contrato, sem copiar um fallback fictício disfarçado.

## Gate e limites

- Validação JSON Schema, ordem de volumes, identidade, sequência de folhas, IDs, capítulos e ranges, numeração interna, capa inicial e contracapa final. A obra parcial é permitida desde que corresponda exatamente ao bundle aprovado.
- SHA-256 do ZIP e manifesto conferidos contra pins; hash/bytes/dimensões/formato WebP e prefixo do filename conferidos; paths do próprio volume, rejeição de symlink, ZIP traversal, entradas duplicadas, criptografadas e excesso de tamanho. Somatório físico de todos os derivados de cada volume <=50.000.000 bytes, inclusive capa/editoriais/variantes. Limites estáticos de 20 mil arquivos e 25 MiB por arquivo.
- Whitelist do frontend e das imagens manifestadas, padrões comuns de segredos bloqueados (heurístico). Não há autorização automática baseada em flag `published`: essa flag é formato de edição, não permissão. Revisão visual/manual, origem de cada pin e verificação de textos/alt/metadata continuam necessárias.
- Nenhuma conexão de upload instalada. O responsável confere privacidade/destino, política atual e custo zero e obtém autorização separada antes de distribuir. Importante: **Pages público não protege uma edição só para o dono**. Acesso privado requer solução privada comprovada; não usar URL obscura como controle.
- Cloudflare Pages estático gratuito é opção futura para site+mídia same-origin; GitHub Pages fallback, ciente de visibilidade pública e limites. Sem ativar planos pagos, Functions ou R2. Fontes oficiais: [limites Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/), [headers](https://developers.cloudflare.com/pages/configuration/headers/), [limites GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [visibilidade](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). Revalidar condições. 
- Testes: `python3 -m unittest discover -s scripts -p 'test_package_approved.py' -v`. Somente imagens geradas sinteticamente nos testes; não rastrear arte real nem dados de aprovação.

## Identidade estável e revisões
Use `editionId` estável para a mesma coleção lógica, inclusive após corrigir capas ou páginas. Não renomeie volume, capítulo ou página apenas porque a imagem mudou. O hash da mídia muda e o `releaseId` em `release.json` identifica nova versão determinística do inventário completo. Não use esse hash como identidade de progresso.

O novo leitor pode suportar `progressId` opcional, separado de `editionId`. A lista de aprovação pode declarar esse campo; se o schema instalado o autoriza, o empacotador o inclui (default: editionId). Em schema anterior, progressId idêntico ao editionId funciona pelo fallback do leitor; progressId distinto é rejeitado em vez de inserir campo inválido. O ID de release continua separado em release.json para evitar hash circular. Não é necessário alterar bundles individuais nem regenerar o dist anterior cujo editionId permanece estável. Teste sintético troca somente a capa, verifica IDs/chapters iguais, outras imagens iguais e releaseId diferente.
