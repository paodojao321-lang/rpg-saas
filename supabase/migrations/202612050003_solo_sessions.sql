-- Sprint 4: sessão solo durável e retomável; narrador local em dev.
create table if not exists public.solo_sessions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('active', 'paused', 'completed')) default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.solo_session_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.solo_sessions(id) on delete cascade,
  sequence integer not null check (sequence > 0),
  speaker text not null check (speaker in ('player', 'gm')),
  content text not null check (char_length(content) between 1 and 4000),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (session_id, sequence)
);
alter table public.solo_sessions enable row level security;
alter table public.solo_session_turns enable row level security;
create policy "solo_session_owner_read" on public.solo_sessions for select to authenticated using (player_id = (select auth.uid()));
create policy "solo_session_member_create" on public.solo_sessions for insert to authenticated with check (
  player_id = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);
create policy "solo_session_owner_update" on public.solo_sessions for update to authenticated using (player_id = (select auth.uid())) with check (player_id = (select auth.uid()));
create policy "solo_turns_owner_read" on public.solo_session_turns for select to authenticated using (
  exists (select 1 from public.solo_sessions s where s.id = session_id and s.player_id = (select auth.uid()))
);
create policy "solo_turns_owner_append" on public.solo_session_turns for insert to authenticated with check (
  created_by = (select auth.uid()) and exists (select 1 from public.solo_sessions s where s.id = session_id and s.player_id = (select auth.uid()))
);

