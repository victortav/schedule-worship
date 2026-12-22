# Plano de lógica e dados do repertório

## Estado atual

`events.notes` guarda observações do evento. `event_songs` associa músicas com `position` e chave composta por evento e música. `fetchEventSongs` devolve músicas ordenadas. `adminSetEventSongs` apaga e reinsere associações em duas operações. O seletor existe em `web/js/views/_shared.js`. A rota `#/cifra/:id` identifica a cifra.

## Tarefas

### B1 — Descrição e avisos

- Reutilizar `events.notes` como texto único de descrição e avisos, editável por membros.
- Integrar leitura e atualização pontual em `api.js`, com retorno do evento atualizado. Coordenar com frontend e responsável pela migração.
- Critério: edição por membro conforme regra funcional solicitada, campos vazios e falhas tratados, conteúdo persistido após recarregar.

### B2 — Lista única

- Usar a lista ordenada de `event_songs` como fonte única para leitura e edição. Evitar uma segunda lista persistida.
- Contrato proposto `setEventSongs(eventId, songIds)` com IDs únicos e posições consecutivas. Considerar atualização transacional para evitar perda da lista em falha intermediária.
- Critério: inclusão, remoção e reordenação preservam a sequência após recarga. Rejeitar IDs repetidos e tratar lista vazia.

### B3 — Cadeado do repertório

Estado exclusivamente local da interface. Começa bloqueado ao abrir o evento. Impede remover e mover, permite adicionar. Sem operação de persistência ou migração.

### B4 — Navegação contextual

- Manter `fetchSong(churchId, id)` para carregar a cifra e gerar links `#/cifra/:id` a partir da lista do evento.
- Preservar a origem evento ou biblioteca para retorno à tela de partida, usando uma referência de navegação interna.
- Critério: cada música abre a cifra correspondente, retorno recupera a origem e música ausente apresenta mensagem útil.

## Verificação e dependências

- [ ] Acordar campos e semântica com frontend e responsável pelo banco.
- [ ] Preparar migração compatível com dados existentes e registrar estado de aplicação.
- [ ] Testar gravação, recarga, lista vazia, ordem, falha intermediária, estado do cadeado e navegação de retorno.
- [ ] Registrar resultados reais e limitações de acesso no plano geral.

## Decisão vigente sobre o cadeado

O cadeado é um estado visual local da página. Ao abrir um evento, começa sempre bloqueado. O bloqueio desabilita apenas remover e mover músicas. Adicionar continua disponível. O estado não é salvo e não afeta outros usuários. Não há migração para o cadeado. As propostas anteriores de persistência desse estado estão descartadas.
