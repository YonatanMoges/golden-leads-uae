-- Separate staff-only staging deployment. Review all grants before use.
begin;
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
