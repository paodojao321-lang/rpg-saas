-- Sprint 7: fila de importação e trechos com citação; processamento por worker.
create table if not exists public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  requested_by uuid not null references auth.users(id),
  storage_path text not null,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null check (mime_type in ('application/pdf', 'text/plain', 'text/markdown')),
  size_bytes bigint not null check (size_bytes between 1 and 20971520),
  status text not null check (status in ('queued', 'processing', 'completed', 'failed')) default 'queued',
  error_code text,
  created_at timestamptz not null default now()
);
create table if not exists public.research_sources (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  import_job_id uuid references public.import_jobs(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  locator text not null check (char_length(locator) between 1 and 500),
  excerpt text not null check (char_length(excerpt) <= 1200),
  page integer check (page is null or page > 0),
  audience text not null check (audience in ('gm_only', 'party', 'public')) default 'gm_only',
  search_document tsvector generated always as (to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(excerpt, ''))) stored,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists research_sources_search_idx on public.research_sources using gin(search_document);
alter table public.import_jobs enable row level security;
alter table public.research_sources enable row level security;
create policy "import_job_owner_read" on public.import_jobs for select to authenticated using (requested_by = (select auth.uid()));
create policy "import_job_campaign_member_create" on public.import_jobs for insert to authenticated with check (
  requested_by = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.has_campaign_role(c.id, 'game_master')))
);
create policy "research_sources_scoped_read" on public.research_sources for select to authenticated using (
 exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or (public.has_campaign_role(c.id, 'game_master') or audience <> 'gm_only')))
);
create policy "research_sources_gm_add" on public.research_sources for insert to authenticated with check (
 created_by = (select auth.uid()) and exists (select 1 from public.campaigns c where c.id = campaign_id and (c.owner_id = (select auth.uid()) or public.has_campaign_role(c.id, 'game_master')))
);

