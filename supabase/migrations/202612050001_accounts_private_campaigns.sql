-- Sprint 2: propriedade e participação de campanhas com RLS como barreira final.
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  mode text not null check (mode in ('solo', 'multiplayer')),
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('player', 'game_master')),
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create index if not exists campaign_members_user_id_idx on public.campaign_members(user_id);
alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;


-- Security-definer membership checks avoid recursive RLS evaluation between campaigns and members.
create or replace function public.is_campaign_member(p_campaign_id uuid, p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.campaigns c where c.id = p_campaign_id and c.owner_id = p_user_id) or exists (select 1 from public.campaign_members m where m.campaign_id = p_campaign_id and m.user_id = p_user_id);
$$;
create or replace function public.has_campaign_role(p_campaign_id uuid, p_role text, p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  (p_role = 'game_master' and exists (select 1 from public.campaigns c where c.id = p_campaign_id and c.owner_id = p_user_id)) or exists (select 1 from public.campaign_members m where m.campaign_id = p_campaign_id and m.user_id = p_user_id and m.role = p_role);
$$;
revoke all on function public.is_campaign_member(uuid, uuid) from public, anon;
revoke all on function public.has_campaign_role(uuid, text, uuid) from public, anon;
grant execute on function public.is_campaign_member(uuid, uuid) to authenticated;
grant execute on function public.has_campaign_role(uuid, text, uuid) to authenticated;
create policy "campaign_read_owner_or_member" on public.campaigns
  for select to authenticated using (
    owner_id = (select auth.uid()) or public.is_campaign_member(campaigns.id)
  );
create policy "campaign_create_as_owner" on public.campaigns
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "campaign_update_owner_only" on public.campaigns
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "campaign_delete_owner_only" on public.campaigns
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "membership_read_self_or_campaign_owner" on public.campaign_members
  for select to authenticated using (
    user_id = (select auth.uid()) or exists (
      select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = (select auth.uid())
    )
  );
create policy "membership_add_by_campaign_owner" on public.campaign_members
  for insert to authenticated with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = (select auth.uid()))
  );
create policy "membership_change_by_campaign_owner" on public.campaign_members
  for update to authenticated using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = (select auth.uid()))
  );
create policy "membership_remove_by_campaign_owner" on public.campaign_members
  for delete to authenticated using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = (select auth.uid()))
  );


