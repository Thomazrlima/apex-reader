# Pipeline de mídia e portão editorial

**Regra de publicação:** originais, versões não aprovadas, roteiros, fontes de edição, scans de terceiros e credenciais permanecem fora do Git público, de preview e de artefatos públicos. Aprovação de um desenho não equivale a autorização de publicação na internet. O release de uma edição tem sua própria autorização explícita, registrada fora deste repositório. Só publicar assets derivados revisados com autorização para distribuição.

## Etapas futuras
1. Selecionar localmente os PNGs aprovados por lista explícita (ID, ordem, hash do original, edição e autorização verificável). Sem glob recursivo de pasta privada e sem listar caminhos de origem no repositório público.
2. Validar formato, proporção, dimensões e orientação; registrar hash original local, nunca sobrescrever originais. Não cortar margens, trocar lettering, colorir PB, inverter ou aumentar artificialmente resolução.
3. Gerar candidatos WebP e AVIF com dois tamanhos: largura móvel alvo 768 px (limitada à largura nativa) e tamanho detalhado de até 1536 px (limitado à origem). Se o original tiver menor resolução, manter o tamanho nativo e deduplicar candidatos iguais. PNG/JPEG compatível como fallback conforme teste de qualidade. Preservar cor sRGB, remover metadados desnecessários, converter transparência apenas se revisão confirmar o fundo; preservar proporção e bordas.
4. Comparar candidatos com o original no tamanho real de uso e com zoom: lettering fino, hachuras, linhas diagonais, áreas pretas, branco e páginas coloridas. Testar perda visual em AVIF/WebP e ajustar qualidade por tipo; lossless quando necessário. Não impor codec, PSNR/SSIM ou byte máximo que degrade a arte. Guardar métricas de tamanho, tempo de decode, contraste e crops como QA **fora do público** até autorizar as amostras.
5. Escolher derivado aprovado por formato/tamanho e gerar paths relativos com hash de conteúdo (imutáveis), checksums SHA-256 e dimensões. Manifesto não inclui paths privados, nome de arquivo mestre, roteiro, nomes de pessoas privadas ou credenciais.
6. Gate de publicação: verificar autorização da edição, manifesto modo publicado, lista de arquivos exatamente permitida, hashes, ordem, nenhuma página faltante/duplicada, tipos e dimensões coerentes. Inspecionar diretório de saída e arquivo ZIP do deploy. Se arquivo não está na lista, falhar em vez de copiar. Uma PR de código/merge não libera arte.
7. Distribuir somente as variantes prontas ao provedor escolhido após aprovação. Gerar índice/manifesto novo por release, manter originais privados intactos para reprocessar. Excluir derivado revogado do próximo release e rever retenção/cache; não prometer remoção de cópias públicas já baixadas.

## Contrato
`assets/schema/manifest.schema.json` define um modelo inicial e `assets/examples/manifest.fixture.json` é explicitamente fictício. O arquivo demonstrativo referencia paths imaginários e hashes de placeholder: NÃO serve de edição real, nem deve ser usado em produção. A validação semântica proposta checa path seguro, unicidade, existência e checksum, capítulos pertencentes ao volume, sequência de ordinais, tipo/layout, largura proporcional e variantes. `mode: fixture` é somente local/teste; deploy falha.

## Política de cor
O leitor não transforma a paleta, nenhum filtro CSS de inversão sobre a arte. Páginas coloridas e PB, inclusive aberturas especiais, seguem as decisões da edição autorizada no manifesto. A UI pode ter temas, mas nunca mudar o arquivo renderizado.
