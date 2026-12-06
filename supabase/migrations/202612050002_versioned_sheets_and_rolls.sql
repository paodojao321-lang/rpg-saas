-- Sprint 3: fichas versionadas e rolagens persistentes com acesso por campanha.
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);
create table if not exists public.character_sheet_versions (
  character_id uuid not null references public.characters(id) on delete cascade,
  version integer not null check (version > 0),
  sheet jsonb not null check (jsonb_typeof(sheet) = 'object'),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (character_id, version)
);
create table if not exists public.campaign_rolls (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  actor_id uuid not null references auth.users(id),
  expression text not null check (char_length(expression) between 3 and 24),
  results integer[] not null check (cardinality(results) between 1 and 100),
  modifier integer not null check (modifier between -10000 and 10000),
  total integer not null,
  created_at timestamptz not null default now()
);

alter table public.characters enable row level security;
alter table public.character_sheet_versions enable row level security;
alter table public.campaign_rolls enable row level security;
create policy "characters_read_campaign_members" on public.characters for select to authenticated using (
  exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);
create policy "characters_create_as_self_in_campaign" on public.characters for insert to authenticated with check (
  owner_id = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);
create policy "characters_update_owner" on public.characters for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "characters_delete_owner" on public.characters for delete to authenticated using (owner_id = (select auth.uid()));
create policy "sheet_versions_read_campaign_members" on public.character_sheet_versions for select to authenticated using (
  exists (select 1 from public.characters ch join public.campaigns c on c.id = ch.campaign_id where ch.id = character_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);
create policy "sheet_versions_append_by_character_owner" on public.character_sheet_versions for insert to authenticated with check (
  created_by = (select auth.uid()) and exists (select 1 from public.characters ch where ch.id = character_id and ch.owner_id = (select auth.uid()))
);
create policy "rolls_read_campaign_members" on public.campaign_rolls for select to authenticated using (
  exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);
create policy "rolls_create_as_campaign_member" on public.campaign_rolls for insert to authenticated with check (
  actor_id = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.is_campaign_member(c.id)))
);

