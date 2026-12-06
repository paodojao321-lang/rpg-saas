-- Sprint 9: respostas de IA são drafts não confiáveis e invisíveis até aprovação do mestre.
create table if not exists public.ai_narration_drafts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  content text not null check (char_length(content) between 1 and 4000),
  status text not null check (status in ('pending', 'approved', 'rejected')) default 'pending',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null) or (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);
alter table public.ai_narration_drafts enable row level security;
create policy "ai_draft_read_by_gm_or_approved_party" on public.ai_narration_drafts for select to authenticated using (
  public.has_campaign_role(campaign_id, 'game_master') or (status = 'approved' and public.is_campaign_member(campaign_id))
);
create policy "ai_draft_create_by_gm" on public.ai_narration_drafts for insert to authenticated with check (
  created_by = (select auth.uid()) and status = 'pending' and public.has_campaign_role(campaign_id, 'game_master')
);
create policy "ai_draft_review_by_gm" on public.ai_narration_drafts for update to authenticated using (
  status = 'pending' and public.has_campaign_role(campaign_id, 'game_master')
) with check (
  status in ('approved', 'rejected') and reviewed_by = (select auth.uid()) and public.has_campaign_role(campaign_id, 'game_master')
);
