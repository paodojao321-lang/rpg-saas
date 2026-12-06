-- Sprint 5: mundos editáveis com snapshots numerados e imutáveis.
create table if not exists public.worlds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  current_version integer not null default 1 check (current_version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.world_versions (
  world_id uuid not null references public.worlds(id) on delete cascade,
  version integer not null check (version > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (world_id, version)
);
alter table public.worlds enable row level security;
alter table public.world_versions enable row level security;
create policy "world_owner_all" on public.worlds for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "world_versions_owner_read" on public.world_versions for select to authenticated using (exists (select 1 from public.worlds w where w.id = world_id and w.owner_id = (select auth.uid())));
create policy "world_versions_owner_append" on public.world_versions for insert to authenticated with check (created_by = (select auth.uid()) and exists (select 1 from public.worlds w where w.id = world_id and w.owner_id = (select auth.uid())));

