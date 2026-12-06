-- Sprint 6: memória sempre filtrada por audiência e janela narrativa.
create table if not exists public.narrative_memories (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  character_id uuid references public.characters(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 4000),
  audience text not null check (audience in ('gm_only', 'character', 'party', 'public')),
  valid_from_turn integer not null default 0 check (valid_from_turn >= 0),
  valid_until_turn integer check (valid_until_turn is null or valid_until_turn >= valid_from_turn),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check ((audience = 'character' and character_id is not null) or (audience <> 'character'))
);
create index if not exists narrative_memories_scope_idx on public.narrative_memories(campaign_id, audience, valid_from_turn, valid_until_turn);
alter table public.narrative_memories enable row level security;
create policy "memory_read_by_scoped_campaign_access" on public.narrative_memories for select to authenticated using (
  exists (select 1 from public.campaigns c where c.id = campaign_id and (
    c.owner_id = (select auth.uid()) or public.has_campaign_role(c.id, 'game_master') or
    (audience in ('party', 'public') and public.is_campaign_member(c.id)) or
    (audience = 'character' and exists (select 1 from public.characters ch where ch.id = character_id and ch.owner_id = (select auth.uid())) and public.is_campaign_member(c.id))
  ))
);
create policy "memory_add_by_campaign_owner_or_gm" on public.narrative_memories for insert to authenticated with check (
  created_by = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.has_campaign_role(c.id, 'game_master')))
);

