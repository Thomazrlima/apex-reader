# Privacidade, ameaças e liberação manual

O Git público é estritamente código, documentação e fixtures sintéticas. A obra, o processo criativo e fontes privadas têm revisão separada. Não confiar em branch, nome obscuro, robots.txt, noindex, Git LFS, .gitignore ou link aparentemente secreto para proteger conteúdo.

## Ameaças práticas e controles
| Risco | Mitigação |
| --- | --- |
| Build copia toda a pasta de origem | lista de inclusão por release e ID; comparar saída a manifesto; fail-closed se arquivo desconhecido |
| Manifesto revela URL/path do acervo, token ou metadata privada | contrato limitado a derivados relativos publicados; lint de paths e secrets; nenhum path privado em output/listagem; remover EXIF/metadados desnecessários após QA |
| Preview/deploy automático expõe material não aprovado | CI somente fixtures; release manual em ambiente separado; desligar previews até revisão; nenhuma credencial de origem em pipeline pública |
| Path traversal, URL remota ou HTML em campos | validação de schema e regras de URL, normalização segura, rejeitar `..`/esquemas; textos renderizados como dados, não HTML; CSP quando hospedar |
| Provedor guarda histórico/cache de publicação revogada | registrar versão, purge/release de remoção e revisão de disponibilidade; não prometer apagar cópias de terceiros |
| Dados de navegação do leitor vazam | progresso/preferências locais, sem conta/analytics no MVP, não armazenar PII nem token; oferecer limpeza de preferências; descrever logs de provedor se adotado |
| Cota excedida / cobrança | usar plano estático gratuito, acompanhar cotas, sem cartão/billing por padrão; nova aprovação se surgir cobrança ou mudança de provedor |
| Dependências comprometidas ou saída modificada | lockfile, revisão de dependências e scripts, sem tokens em cliente; hash dos arquivos e revisão do artefato final antes de publicar |
| Capturas, relatórios de erro ou comentários vazam páginas | apenas fixtures nos relatórios públicos; evidência editorial em canal privado autorizado; não publicar screenshot de obra não autorizada |

## Checklist manual de release futuro
1. Aprovação editorial da edição exata e de sua distribuição pública, registrada privadamente; confirmação do provedor, visibilidade e custo.
2. Derivados revisados, originais privados intactos; validação de hash/ordem/cor/resolução/fallback; manifesto modo published sem URLs privadas.
3. Executar testes de leitura/roteamento/RTL/acessibilidade/performance com fixtures, depois teste privado com release candidato autorizado; sem auto-upload.
4. Auditar arquivo final (paths, hashes e bytes) e verificar que não contém fonte de arte, roteiros, .env, mapas, previews de terceiros, token ou ferramenta de gestão privada.
5. Revisão humana de autorização + deploy somente do artefato aprovado, não de todo repositório; registrar versão pública, rollback e passos de remoção. Inspecionar site público após publicação autorizada.
6. Se edição ainda não autorizada, permanecer sem site real (fixture local apenas). Não tentar contornar limites gratuitos ou cotas de execução.

## Gate obrigatório de release
**Requisitos obrigatórios (decisão de 22/12/2026):** R$ 0 de custo de hospedagem e distribuição; no máximo **50 MB decimais (50.000.000 bytes) de imagens públicas por volume**, somando capa, páginas narrativas, editoriais, contracapa, thumbnails e quaisquer variantes/fallbacks. Originais privados intactos. Não ativar billing, recarga automática, domínio pago, R2 ou serviço pago. Se a oferta gratuita mudar, atingir cotas ou exigir pagamento, parar e propor alternativa gratuita antes de qualquer mudança. Não há garantia de gratuidade eterna.
Verificar relatório de bytes físicos, legibilidade e variantes escolhidas; reprovar CI acima do limite. Zoom usa a melhor variante web autorizada, sem servir original pesado. Nenhum deploy ou pagamento está autorizado por esta documentação.
