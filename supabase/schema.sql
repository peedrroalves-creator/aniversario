-- Execute este script no SQL Editor do seu projeto Supabase
-- para criar a tabela de aniversários dos amigos.

create extension if not exists pgcrypto;

create table if not exists public.friends_birthdays (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  birth_day smallint not null check (birth_day between 1 and 31),
  birth_month smallint not null check (birth_month between 1 and 12),
  birth_year smallint check (birth_year is null or (birth_year between 1900 and 2100)),
  relationship text not null default 'Amigos',
  phone text,
  gift_ideas text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_friends_birthdays_month_day
  on public.friends_birthdays (birth_month, birth_day);

-- Atualiza automaticamente updated_at em edições
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_friends_birthdays_updated_at on public.friends_birthdays;
create trigger trg_friends_birthdays_updated_at
  before update on public.friends_birthdays
  for each row
  execute function public.set_updated_at();

-- Habilite RLS na tabela friends_birthdays
alter table public.friends_birthdays enable row level security;

-- Políticas básicas de acesso à tabela (SELECT, INSERT, UPDATE, DELETE)
drop policy if exists "Permitir leitura e escrita na tabela friends_birthdays" on public.friends_birthdays;
drop policy if exists "friends_birthdays_select" on public.friends_birthdays;
drop policy if exists "friends_birthdays_insert" on public.friends_birthdays;
drop policy if exists "friends_birthdays_update" on public.friends_birthdays;
drop policy if exists "friends_birthdays_delete" on public.friends_birthdays;

create policy "friends_birthdays_select"
  on public.friends_birthdays
  for select
  to anon, authenticated
  using (true);

create policy "friends_birthdays_insert"
  on public.friends_birthdays
  for insert
  to anon, authenticated
  with check (true);

create policy "friends_birthdays_update"
  on public.friends_birthdays
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "friends_birthdays_delete"
  on public.friends_birthdays
  for delete
  to anon, authenticated
  using (true);

-- Bucket e políticas básicas de armazenamento (Supabase Storage) caso queira salvar fotos
insert into storage.buckets (id, name, public)
values ('friend-avatars', 'friend-avatars', true)
on conflict (id) do nothing;

drop policy if exists "friend_avatars_select" on storage.objects;
drop policy if exists "friend_avatars_insert" on storage.objects;
drop policy if exists "friend_avatars_update" on storage.objects;
drop policy if exists "friend_avatars_delete" on storage.objects;

create policy "friend_avatars_select"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'friend-avatars');

create policy "friend_avatars_insert"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'friend-avatars');

create policy "friend_avatars_update"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'friend-avatars')
  with check (bucket_id = 'friend-avatars');

create policy "friend_avatars_delete"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'friend-avatars');
