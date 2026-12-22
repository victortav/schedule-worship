# Persistência de repertório e avisos

## Campos existentes

- `events.notes` armazena a descrição e os avisos do evento. Nenhum campo novo é necessário para avisos.
- `event_songs.position` já representa a ordem das músicas por evento. A chave composta identifica cada associação.
- `songs.chord_text` armazena a cifra da música. `updated_by` e `updated_at` registram a última gravação conforme a migração de cifras.
- O esquema consultado não possui campo específico para o cadeado do repertório.

## Decisões e migração

Descrição e ordem usam campos existentes. O cadeado é local à interface, sem coluna ou migração.

## Dependências

- Backend deve preservar `position` ao salvar a lista.
- O frontend mantém o cadeado apenas na página, sem gravar seu estado.
- Aplicação de eventual migração depende de acesso ao projeto Supabase correto. Registrar confirmação manual do responsável quando o ambiente não tiver acesso.

## Critérios de aceite

- Após salvar e recarregar, a sequência corresponde às posições do evento.
- Observações ou avisos persistem conforme o contrato escolhido.
- Após recarga, o cadeado volta ao estado ligado.
- Eventos existentes continuam funcionando após eventual migração. Registrar resultado de testes e ambiente utilizado.

## Decisão vigente sobre o cadeado

O cadeado é um estado visual local da página. Ao abrir um evento, começa sempre bloqueado. O bloqueio desabilita apenas remover e mover músicas. Adicionar continua disponível. O estado não é salvo e não afeta outros usuários. Não há migração para o cadeado. As propostas anteriores de persistência desse estado estão descartadas.
