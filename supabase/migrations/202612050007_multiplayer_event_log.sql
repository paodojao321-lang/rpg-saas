-- Sprint 8: trilha persistente de eventos; Realtime funciona só como notificação.
create table if not exists public.campaign_events (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  actor_id uuid not null references auth.users(id),
  event_type text not null check (event_type in ('player_action', 'gm_narration', 'roll', 'state_change')),
  audience text not null check (audience in ('party', 'gm_only')) default 'party',
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 8000),
  created_at timestamptz not null default now(),
  unique (campaign_id, idempotency_key)
);
create index if not exists campaign_events_history_idx on public.campaign_events(campaign_id, created_at, id);
alter table public.campaign_events enable row level security;
create policy "campaign_events_read_scoped_member" on public.campaign_events for select to authenticated using (
  public.is_campaign_member(campaign_id) and (audience = 'party' or public.has_campaign_role(campaign_id, 'game_master'))
);
create policy "campaign_events_insert_authorized_role" on public.campaign_events for insert to authenticated with check (
 actor_id = (select auth.uid()) and public.is_campaign_member(campaign_id) and
 ((event_type in ('player_action', 'roll') and audience = 'party') or public.has_campaign_role(campaign_id, 'game_master'))
);

-- Private channels carry event IDs/invalidation only; authoritative payloads are selected under table RLS.
alter table public.campaign_events replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.campaign_events;
exception when duplicate_object then null;
end $$;
create policy "campaign_private_channel_member_read" on realtime.messages for select to authenticated using (
  split_part(realtime.topic(), ':', 1) = 'campaign' and
  substring(realtime.topic() from 10) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' and
  public.is_campaign_member(substring(realtime.topic() from 10)::uuid)
);
create policy "campaign_private_channel_member_send" on realtime.messages for insert to authenticated with check (
  split_part(realtime.topic(), ':', 1) = 'campaign' and
  substring(realtime.topic() from 10) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' and
  public.is_campaign_member(substring(realtime.topic() from 10)::uuid)
);
