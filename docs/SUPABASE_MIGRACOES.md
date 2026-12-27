# Migrações do Supabase

## Projeto de destino

O vínculo local informado aponta para o projeto `gestao-louvor`, referência `rouevilgawojkbpunhse`. A referência coincide com a URL pública usada em `web/js/config.js`. O estado local do CLI permanece fora do controle de versão.

## Procedimento

1. Prepare um arquivo SQL em `supabase/migrations/` e mantenha `supabase/schema.sql` atualizado quando aplicável.
2. Registre no plano a migração, seu objetivo e o projeto de destino.
3. Quando o ambiente tiver acesso ao projeto vinculado, confira o histórico de migrações e a prévia das alterações pendentes antes de aplicar. O comando de envio pode aplicar várias migrações.
4. Quando a VPN impedir o acesso, o responsável pode executar o SQL no editor do projeto no painel. Registre a confirmação e verifique o resultado no aplicativo.
5. Confira o histórico do CLI antes de futuros envios. A execução pelo editor SQL pode deixar o histórico do CLI diferente do estado real do banco.

O [guia oficial do Supabase](https://supabase.com/docs/guides/deployment/database-migrations) descreve o fluxo de publicação e as opções de histórico.

## Registro de execução

| Migração | Estado | Evidência |
| --- | --- | --- |
| `20261220_song_chords.sql` | Aplicada manualmente, conforme informado pelo responsável | Execução não verificada diretamente no banco pelo agente |
| `20261220123000_event_song_key_override.sql` | Aplicada manualmente, conforme informado pelo responsável | A confirmação da execução veio do responsável. O agente não verificou a coluna diretamente no banco. |

O cadeado do repertório é visual e local, inicialmente bloqueado. Não há migração de cadeado. Descrição e avisos usam `events.notes`.
