# ADR 0001 — hospedagem estática / CDN

**Estado:** proposto e adiado. Não configurar Pages, Workers, domínio, checkout ou deploy neste PR. Revisão das condições antes da decisão. Data da consulta documental: 22/12/2026.

## Contexto
O leitor é estático e dominado por imagens, com leitura móvel e possibilidade de acervo crescer. O código pode ser público, mas fontes editoriais e assets inéditos não podem entrar em branch, artefato, preview público nem ser acessados pelo navegador. O build exporta apenas uma edição autorizada.

## Alternativas
| Critério | GitHub Pages | Cloudflare Pages / CDN |
| --- | --- | --- |
| Setup | integração com repositório, hospedagem estática, opção de build Actions | hospedagem estática com distribuição pelo CDN; direct upload ou integração controlada, preview requer cuidado |
| Capacidade | site publicado até 1 GB; uso mensal de banda com limite indicativo de 100 GB; fonte recomendada ≤1 GB; deploy deve terminar em até 10 min | Free: até 20 mil arquivos por site, 25 MiB por asset, 500 builds mensais conforme docs; Functions têm limites/custos separados |
| Cache | usar hash de conteúdo e revalidar manifesto, opções de cabeçalhos mais limitadas | ETag/revalidação e CDN integrados; cabeçalhos específicos se necessário. Evitar regras que mantenham manifesto velho. |
| Privacidade | site publicado geralmente público inclusive quando origem não é pública; não usar Pages como proteção | URL de produção/preview pode ser pública; não tratar noindex como acesso privado. Confirmar controles antes de qualquer preview. |
| Custo | possível começar sem custo de hospedagem de site público, sujeito às condições/limites e uso de Actions | plano Free pode servir piloto; verificar limites, custos, termos e eventual armazenamento separado antes de ativar; não assumir gratuidade sem limite |
| Crescimento | se o corpus e a banda crescerem, migrar/CDN externo | assets distribuídos, maior controle de cache; para objetos grandes/mais conteúdo avaliar armazenamento/CDN separado e custo |

Modelo de capacidade (estimativa, não tráfego real): 20 imagens × 300 kB por sessão ≈6 MB; 10 mil sessões ≈60 GB/mês antes de cache, capas e variantes. O número de páginas e tamanhos precisam ser medidos. Um catálogo com N folhas, dois formatos × dois tamanhos + fallback = vários arquivos por folha; acompanhar contagem, bytes de release e banda para não ultrapassar limites.

## Decisão proposta
MVP estático portátil, hash routes, build sem dependência de backend, sem credenciais no cliente. **Cloudflare Pages estático é a recomendação inicial** para site e derivados de imagens na mesma origem, GitHub como fonte do código; GitHub Pages é alternativa para piloto pequeno. Avaliar Workers Static Assets, recomendação atual da documentação Cloudflare para novos sites estáticos. Não ativar R2, CDN paga ou produto com faturamento; restrição R$ 0. Ver [comparação de hospedagens e projeções](../hosting-comparison.md). Escolher depois de medir assets e confirmar autorização, visibilidade, condições e custo. Se o conteúdo real não estiver autorizado para publicação, usar somente fixtures locais. Nunca conectar automaticamente o acervo privado ao provedor, e não ativar deploy de PRs com material editorial.

## Fontes oficiais consultadas
- [Limites GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Criar GitHub Pages e visibilidade](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Configuração da origem de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Limites Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/)
- [Serving Pages, cache e revalidação](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Deploy de HTML estático](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)

## Consequências
O projeto não escolhe hospedagem nem executa build/deploy durante a preparação. Escolha final depende de teste de volume/qualidade, política de conteúdo do provedor e aprovação do autor. Os arquivos públicos autorizados devem ter versão e rollback documentados; revogação não elimina cópias já baixadas.

## Restrições aceitas (decisão autoral)
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
A implantação continua adiada e separadamente autorizada. O teto inclui todos os derivados que a origem pública hospeda para o volume, não apenas bytes normalmente acessados. Uma rota privada para PDF não será criada como parte deste leitor estático público. Não há compra de domínio próprio; usar subdomínio gratuito se permitido. Cada release requer prova de bytes e revisão visual.
