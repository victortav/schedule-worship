# Cifras ChordPro e tons — continuidade

## Contrato de dados

- `songs.music_key` mantém o tom original da música.
- `event_songs.music_key_override` armazena o tom escolhido para aquela música naquele evento.
- Transposição no visualizador é local e não grava alterações.
- Cifra nova usa ChordPro com acordes inline, por exemplo `[C]palavra`.

## Estado das tarefas

- [x] Frontend e backend — ler e gravar `event_songs.music_key_override`; transposição temporária no visualizador.
- [ ] Supabase — aplicar a migração no ambiente de destino. Aceite — coluna disponível e confirmação registrada pelo responsável. Produção permanece não confirmada até verificação explícita.
- [x] Frontend — controles de transposição, modo vocal e fonte adicionados.
- [x] Frontend — conversão de texto legado implementada no cliente e disponível na importação.
- [x] Documentação — guia `CIFRAS.md` atualizado.
- [ ] Revisar visualmente cifras importadas com alinhamentos ambíguos antes de salvá-las.

## Estado

Implementação local concluída. A migração está preparada, mas não aplicada nem verificada no banco de produção. A conversão por alinhamento de colunas pode exigir revisão manual da cifra antes de salvar.
