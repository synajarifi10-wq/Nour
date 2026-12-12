-- Nur – Freunde-Funktion
-- In Supabase: SQL Editor → New query → diesen ganzen Text einfügen → Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 30),
  code text unique not null,
  city text,
  lat double precision,
  lng double precision,
  tz text,
  share_location boolean not null default true,
  dhikr_today int not null default 0,
  dhikr_day date,
  dhikr_total int not null default 0,
  quiz_safe int not null default 0,
  quran_read int not null default 0,
  letters int not null default 0,
  duas int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;

-- Hilfsfunktion: Sind zwei Personen verbunden (Freund oder offene Anfrage)?
create or replace function public.is_connected(a uuid, b uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.friendships
    where (requester = a and addressee = b) or (requester = b and addressee = a)
  );
$$;

-- Profile: nur selbst, Freunde und Personen mit offener Anfrage sehen dein Profil
drop policy if exists "profile_select" on public.profiles;
create policy "profile_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_connected(auth.uid(), id));
drop policy if exists "profile_insert" on public.profiles;
create policy "profile_insert" on public.profiles for insert to authenticated
  with check (id = auth.uid());
drop policy if exists "profile_update" on public.profiles;
create policy "profile_update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profile_delete" on public.profiles;
create policy "profile_delete" on public.profiles for delete to authenticated
  using (id = auth.uid());

-- Freundschaften
drop policy if exists "friend_select" on public.friendships;
create policy "friend_select" on public.friendships for select to authenticated
  using (auth.uid() in (requester, addressee));
drop policy if exists "friend_insert" on public.friendships;
create policy "friend_insert" on public.friendships for insert to authenticated
  with check (requester = auth.uid() and status = 'pending');
drop policy if exists "friend_accept" on public.friendships;
create policy "friend_accept" on public.friendships for update to authenticated
  using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
drop policy if exists "friend_delete" on public.friendships;
create policy "friend_delete" on public.friendships for delete to authenticated
  using (auth.uid() in (requester, addressee));

-- Freund per Code finden (gibt nur Name und ID zurück)
create or replace function public.find_by_code(c text)
returns table (id uuid, name text) language sql security definer set search_path = public stable as $$
  select p.id, p.name from public.profiles p
  where p.code = upper(trim(c)) and p.id <> auth.uid();
$$;
revoke all on function public.find_by_code(text) from public, anon;
grant execute on function public.find_by_code(text) to authenticated;
