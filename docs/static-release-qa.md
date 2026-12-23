# Empacotamento offline, somente fixture

Este procedimento monta uma pasta estática de demonstração, não uma edição real nem um site publicado. Não aceita `mode: published`, não faz upload, não cria conta, não ativa billing, não executa deploy nem lê o acervo. R$ 0 obrigatório e orçamento de 50.000.000 bytes de imagens por volume. Modo fixture é uma marca declarativa; revisar a origem sintética manualmente antes de executar.

## Executar

No checkout da branch de QA, com Python, Pillow e jsonschema disponíveis:

```sh
python3 -m unittest discover -s scripts -p 'test_package_fixture.py' -v
# Se quiser inspecionar um build:
python3 pipeline/create_fixture.py /tmp/apex-qa-fixture
python3 pipeline/apex_assets.py --config /tmp/apex-qa-fixture/config.json --source-root /tmp/apex-qa-fixture/masters --output-root /tmp/apex-qa-fixture/releases
python3 scripts/package_fixture.py --frontend frontend --media /tmp/apex-qa-fixture/releases/<release-id> --output /tmp/apex-qa-static
python3 -m http.server 8080 --bind 127.0.0.1 --directory /tmp/apex-qa-static/<static-release-id>
```

Substituir os IDs pelos valores emitidos pelo pipeline e empacotador. Abrir somente http://127.0.0.1:8080 no dispositivo local; não usar túnel/publish. O diretório de saída fica fora do Git. Não servir diretório de trabalho ou pastas com conteúdo privado. Não copie as fontes editoriais.

## O que o gate verifica

- Somente quatro arquivos de código frontend explicitamente permitidos; sem dependências remotas ou cópia recursiva do projeto. Padrões de segredo óbvios bloqueados; verificação heurística não substitui revisão humana. Nenhuma credencial deve existir no código.
- Modo fictício, JSON Schema, lista exata de assets, paths relativos WebP com prefixo do SHA-256, dimensão, formato, integridade e tamanho; ausência de symlink, arquivo adicional ou adulteração.
- Limite físico dos derivados por volume, inclusive capa/editoriais/variantes; limites de arquivos estáticos 20 mil e 25 MiB por arquivo. Não representa o tráfego real.
- `release.json` contém manifesto de hashes/bytes de cada arquivo exceto ele próprio, identificação pelo hash determinístico do inventário e aviso de revisão manual. Pasta imutável, repetição idêntica é verificada; não sobrescreve release divergente.
- `manifest.fixture.json` é alias idêntico para compatibilidade com o protótipo atual; `manifest.json` mantém contrato. Nenhuma busca automática de edição real.
- `404.html` serve página não encontrada, sem fallback silencioso de imagem/manifesto. Rotas de hash do leitor não precisam do fallback SPA.

## Hospedagem futura, não habilitada

Cloudflare Pages estático seria a primeira opção, em plano Free, com site e mídia na mesma origem. O candidato inclui `_headers`: política de origem única, no-referrer, nosniff, cache revalidável para arquivos atuais/manifests e cache de um ano para WebP cujo filename foi conferido contra hash. A regra CSP ainda deve passar pelo navegador real; estilos inline permanecem conservadoramente permitidos porque o leitor usa dimensionamento dinâmico. Não ativar Functions, Workers pagos, R2, domínio pago ou qualquer faturamento. GitHub Pages é alternativa; não assumir que interpreta `_headers`. Revalidar termos/cotas no momento da implantação.

Fontes oficiais: [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/), [limites de Pages](https://developers.cloudflare.com/pages/platform/limits/), [serving Pages/cache e 404](https://developers.cloudflare.com/pages/configuration/serving-pages/), [GitHub Pages limites](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Limites e próximos gates

O teste HTTP loopback testa arquivos e respostas 404, não comportamento DOM, CSP ou cabeçalhos de CDN; Python http.server não interpreta _headers. Não há prova visual, navegador real, CDN, RTT ou performance. Antes de qualquer produção: teste visual celular/desktop e acessibilidade; inspeção do diretório de saída e autorização editorial/destino explícita; confirmar R$ 0 e limites atuais; validar headers e rollback no ambiente autorizado. Esta ferramenta é deliberadamente incapaz de montar edição real. Uma futura ferramenta de produção precisa de autenticação de autorização independente, revisão de manifesto, gate fail-closed e confirmação do autor.
