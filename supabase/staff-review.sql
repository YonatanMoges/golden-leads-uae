-- Review on a staging copy first. This restricts existing browser access.
-- Confirm lead_id is unique and next_follow_up_at is nullable timestamptz.
begin;
alter table public.leads
 add column if not exists follow_up_completed_at timestamptz,
 add column if not exists deal_value numeric check (deal_value >= 0),
 add column if not exists commission numeric check (commission >= 0);
alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
grant select, update on public.leads to authenticated;
-- Single agency. Set app_metadata.crm_staff to boolean true via admin tooling only.
create policy crm_staff_guard on public.leads as restrictive for all to authenticated
 using ((auth.jwt()->'app_metadata'->>'crm_staff') = 'true')
 with check ((auth.jwt()->'app_metadata'->>'crm_staff') = 'true');
create policy crm_staff_read on public.leads for select to authenticated using (true);
create policy crm_staff_edit on public.leads for update to authenticated using (true);
commit;
