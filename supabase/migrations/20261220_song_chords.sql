-- Armazenamento de cifras e identificação da última edição.
-- Aplicar também em bancos já existentes.
begin;

alter table public.songs
  add column if not exists chord_text text,
  add column if not exists updated_by uuid references public.profiles (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.set_song_edit_metadata()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists song_edit_metadata on public.songs;
create trigger song_edit_metadata before insert or update on public.songs
  for each row execute function public.set_song_edit_metadata();

commit;
