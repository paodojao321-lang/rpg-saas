-- Sprint 10A: mapas privados versionados; só uma versão ativa por campanha.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('campaign-maps', 'campaign-maps', false, 8388608, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table public.campaign_maps (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp')),
  file_size_bytes integer not null check (file_size_bytes between 1 and 8388608),
  is_active boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (storage_path like campaign_id::text || '/%')
);
create unique index campaign_maps_one_active_per_campaign_idx
  on public.campaign_maps(campaign_id) where is_active;
create index campaign_maps_campaign_created_idx on public.campaign_maps(campaign_id, created_at desc);
alter table public.campaign_maps enable row level security;

create policy "campaign_maps_read_members" on public.campaign_maps
  for select to authenticated using (public.is_campaign_member(campaign_id));
create policy "campaign_maps_insert_gm" on public.campaign_maps
  for insert to authenticated with check (
    created_by = (select auth.uid()) and not is_active and public.has_campaign_role(campaign_id, 'game_master')
  );

create or replace function public.activate_campaign_map(p_campaign_id uuid, p_map_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_campaign_role(p_campaign_id, 'game_master') then
    raise exception 'forbidden';
  end if;
  if not exists (
    select 1 from public.campaign_maps m where m.id = p_map_id and m.campaign_id = p_campaign_id
  ) then
    raise exception 'map_not_found';
  end if;
  update public.campaign_maps set is_active = false
  where campaign_id = p_campaign_id and is_active and id <> p_map_id;
  update public.campaign_maps set is_active = true
  where campaign_id = p_campaign_id and id = p_map_id;
end;
$$;
revoke all on function public.activate_campaign_map(uuid, uuid) from public, anon;
grant execute on function public.activate_campaign_map(uuid, uuid) to authenticated;

create policy "campaign_map_objects_read_members" on storage.objects
  for select to authenticated using (
    bucket_id = 'campaign-maps' and
    (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' and
    public.is_campaign_member(((storage.foldername(name))[1])::uuid)
  );
create policy "campaign_map_objects_insert_gm" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'campaign-maps' and
    (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' and
    public.has_campaign_role(((storage.foldername(name))[1])::uuid, 'game_master')
  );
