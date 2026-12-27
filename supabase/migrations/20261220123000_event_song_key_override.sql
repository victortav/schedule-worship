-- Tom específico para a execução da música neste evento.
begin;

alter table public.event_songs
  add column if not exists music_key_override text;

commit;
