# Hospedagem gratuita • site + imagens

**Consulta:** 22/12/2026, condições descritas nas fontes oficiais. Limites, preços, elegibilidade, política e disponibilidade podem mudar; revalidar na implementação. Nenhuma conta, billing, domínio, integração ou deploy foi habilitado. O objetivo é site estático leve e publicação somente de derivados explicitamente autorizados, sem expor fontes privadas.

## Matriz de alternativas

| Provedor / modalidade | Limites relevantes (plano gratuito) | Política / risco de interrupção ou custo | Adequação ao APEX |
| --- | --- | --- | --- |
| **Cloudflare Pages, site e imagens estáticas** | 20.000 arquivos no Free; 25 MiB por asset; 500 builds/mês; acessos estáticos gratuitos e ilimitados conforme docs, sem Functions | Não confundir limites estáticos com Functions/Workers; limites por projeto e regras de uso ainda se aplicam. Preview pode ser público; noindex não é acesso privado. Sem promessa de disponibilidade ilimitada. | **Recomendação inicial**, uma única origem/projeto, CDN integrado, sem storage externo ou transformação dinâmica. |
| **GitHub Pages, site e imagens estáticas** | site ≤1 GB, fonte recomendada ≤1 GB, tráfego 100 GB/mês soft; deploy até 10 min | Free em repo público; outros planos aceitam repo privado, mas a publicação em geral é pública. Pode limitar/tratar excesso de tráfego; não para e-commerce/SaaS comercial. Raw GitHub não é CDN de mídia. | Alternativa simples, especialmente piloto pequeno. Controlar tamanho do build e tráfego. |
| **Cloudflare R2 (somente mídia, futuro)** | Standard 10 GB-month, 1M operações classe A, 10M classe B/mês; egress Internet gratuito | Excesso de armazenamento/operações pode ser cobrado; Standard terá reajuste de US$0,015 para US$0,0185/GB-month em 2027 (datas dependem de nova/existente assinatura), outros custos continuam. Bucket público expõe mídia e exige revisão. | Somente referência comparativa; não ativar R2, billing ou cobrança para este projeto. |
| **Vercel Hobby** | 100 GB Fast Data Transfer de referência; recursos de build/API têm cotas próprias | Hobby para uso pessoal não comercial; excesso de cota pode pausar uso até renovação. Não pressupor uso comercial gratuito. | Alternativa técnica de piloto pessoal, menos interessante para tráfego editorial recorrente ou futura monetização. |
| **Netlify Free (credit-based)** | 300 créditos/mês; transferência 20 créditos/GB, deploy de produção 15 créditos; solicitações também consomem créditos | Se exceder, projetos Free podem pausar; não concluir que 300 créditos equivalem a banda reservada. Previews/regras dependem do plano. | Pouca previsibilidade em leitura de mídia; 15 GB teóricos antes de deploys e requisições. |
| **Firebase Hosting Spark** | 10 GB de armazenamento e 10 GB/mês de transferência no Hosting | Quotas por projeto; rede excedente pode interromper entrega até renovação ou exigir Blaze (billing); não habilitar. | Adequado só a teste pequeno; banco/auth desnecessários ao MVP. |
| **Cloudinary Free (somente mídia)** | 25 créditos compartilhados para armazenamento, transformações e banda, não 25 GB garantidos para cada categoria | Transformações e tráfego competem pelos mesmos créditos; custos/limites de upgrade. Não uploadar originais privados. | Bom para transformações dinâmicas quando necessárias, não vale para páginas pré-otimizadas sob demanda alta. |
| **Supabase Storage Free (somente mídia)** | 1 GB armazenamento, 5 GB cached egress + 5 GB uncached, limites separados | Projetos Free podem pausar após 1 semana de inatividade; excesso de recursos pode exigir upgrade; acesso público precisa revisão. | Não justifica backend/bucket só para imagens estáticas do MVP. |

O critério é custo zero obrigatório e simplicidade operacional sem risco de exposição; os serviços não são equivalentes. Nenhum “gratuito” significa SLA garantido ou permissão para hospedar arte não autorizada. Registrar cotas em conta/pedido real antes de habilitar.

## Projeções aproximadas (sem tráfego real)

Amostra agregada local: WebP q90 nativo ~597 kB/página; WebP q90 850 px ~425 kB/página. Consultar [benchmark de mídia](media-pipeline.md#referência-de-quantificação-local-agregada) para limites e qualidade. Valores decimais, **apenas estimativa**. Um volume hipotético de 100 páginas:
- Originais médios da amostra: ~316,3 MB, permanecem privados.
- Nativo WebP90: ~59,7 MB, econômico 850 px ~42,5 MB. Duas variantes pré-renderizadas: ~102,2 MB (não permitido: excede teto de 50 MB) (mais capas, metadata e fallback). Se adicional AVIF/lossless, somar bytes respectivos; não publicar candidatos rejeitados.
- Contagem: 100 páginas × 2 variantes = 200 arquivos, ou 400–500 com dois formatos e fallback; acrescer HTML/CSS/JS/manifestos. 20 mil arquivos dão, idealmente, ~10 mil páginas com duas variantes ou ~4 mil com cinco, menor após overhead.

| Leitura simulada, sem cache | Nativo 597 kB/página | Econômico 425 kB/página |
| --- | ---: | ---: |
| 20 páginas, 1 sessão | 11,94 MB | 8,50 MB |
| 1.000 sessões de 20 páginas | 11,94 GB | 8,50 GB |
| 10.000 sessões de 20 páginas | 119,4 GB | 85,0 GB |
| 100 páginas, 1 sessão | 59,7 MB | 42,5 MB |
| 1.000 sessões de 100 páginas | 59,7 GB | 42,5 GB |
| 10.000 sessões de 100 páginas | 597 GB | 425 GB |

Sem contar thumbnails, requisições de JS/HTML, prefetch não consumido, erros/retries, terceiros ou overhead. Cache quente pode reduzir tráfego de origem, não supor que elimina todo tráfego ao leitor. A cota soft de 100 GB do GitHub Pages corresponde teoricamente a ~8.375 sessões nativas de 20 páginas ou ~11.765 econômicas, antes de overhead; Netlify Free 300 créditos / 20 por GB = 15 GB teóricos sem outras chamadas ou deploy (1 produção usa 15 créditos, restam até 14,25 GB sem requests). Firebase Spark 10 GB também pode ser atingido rapidamente (aprox. 837 sessões nativas de 20 páginas). Não tomar número teórico por garantia.

## Recomendação e operação futura (a aprovar)
- **Um projeto Cloudflare Pages estático** com app, manifesto autorizado e variantes otimizadas na mesma origem. GitHub como código/controle de versão, build exportado localmente em diretório de saída isolado; arquivo de mídia gerado fora de Git por padrão. CDN integrado, sem R2/Cloudinary/Supabase/API no MVP. Considerar indicação atual da Cloudflare de Workers Static Assets para projetos novos, sem ativar planos pagos ou Functions; validar proposta, limites e forma de acesso no momento.
- Alternativa: GitHub Pages para piloto pequeno, observar banda e tamanho em 1 GB. Não servir páginas por URL raw GitHub. Não ativar R2 nem outro produto que possa cobrar; se necessário, parar e discutir uma nova alternativa gratuita.
- Modelo de release manual: build local/isolado com whitelist → aprovar edição e derivados → revisão do diretório de saída e manifesto → autoriza explicitamente publicação/provedor → fazer upload somente do artefato aprovado. Não usar preview de PR com arte inédita, nem habilitar deploy automático por push. Planejar rollback de código e edição; eventual revogação de conteúdo não apaga cópias já baixadas.
- Medir distribuição efetiva e alarmes de cota, revisar termos/política comercial se projeto mudar. Não coletar dados pessoais para estimar tráfego sem aprovação. Métricas públicas/privadas de provedor conforme acesso autorizado.

## Fontes oficiais (links diretos)
- [GitHub Pages limites](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Criação/visibilidade](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Cloudflare Pages limites](https://developers.cloudflare.com/pages/platform/limits/) · [Cobrança de Functions x estáticos](https://developers.cloudflare.com/pages/functions/pricing/) · [Cache/serving](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [HTML estático](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)
- [Cloudflare R2 preços e free tier](https://developers.cloudflare.com/r2/pricing/)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Pricing](https://vercel.com/pricing)
- [Netlify Pricing](https://www.netlify.com/pricing/) · [Créditos](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/)
- [Firebase Hosting quotas/pricing](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Cloudinary Pricing](https://cloudinary.com/pricing) · [Créditos](https://cloudinary.com/documentation/developer_onboarding_faq_credits)
- [Supabase Pricing](https://supabase.com/pricing) · [Bandwidth / storage egress](https://supabase.com/docs/guides/storage/serving/bandwidth)

## Requisito autoral de custo e volume
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Com o teto físico completo, 1.000 leituras frias de todo um volume transferem até 50 GB de imagens distintas; 10.000 até 500 GB, antes de retries/preloads/overhead. Sob limite soft de 100 GB do GitHub Pages, 2.000 leituras frias no teto já atingiriam a referência antes de outros assets. Cloudflare Pages estático gratuito same-origin é preferido; nenhum deploy habilitado, nenhum armazenamento externo necessário. Revalidar a política/cotas e se cobrança pode ocorrer antes da escolha; parar se não houver solução R$ 0.
