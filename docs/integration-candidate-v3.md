# Candidato integrado V3

Integra o candidato V2 às correções de fullscreen e sincronização de scroll/deep link. Os dois patches partem do mesmo V2; merge de três vias do app sem conflitos, com HTML/CSS da correção fullscreen. Histórico de ambos preservado.

## Validação em dados sintéticos
- 75 testes anteriores aprovados (35 scripts, 28 pipeline, 12 modelo), sintaxe dos módulos JS, HTTP loopback de 11 recursos incluindo fontes/licença e resposta 404 para caminho ausente.
- Navegador local com 64 folhas fictícias: links inválidos não alteraram marcadores; 12 mudanças rápidas de layout não perderam página; scroll long/wide sincronizou centro, hash e contador; zero pageerrors.
- Tela cheia fallback: entrada, Escape, botão de restauração visível, toggle de saída, retorno à biblioteca; página preservada e estado imersivo resetado; zero pageerrors. O teste força indisponibilidade da API Fullscreen para cobrir o caso real de browser móvel sem suporte. O fullscreen nativo em dispositivos físicos permanece teste separado.
- Nenhuma edição real, imagem, ZIP, credencial ou arquivo de aprovação no commit; não houve publicação pelo processo de integração.

R$0, teto físico 50 MB/volume e autorização de destino/editorial independente permanecem.
