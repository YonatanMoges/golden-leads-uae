-- Additive staging migration. All times use Dubai local time.
begin;
alter table public.leads
 add column if not exists follow_up_time time without time zone,
 add column if not exists follow_up_completed_at timestamptz,
 add column if not exists deal_value numeric check (deal_value >= 0),
 add column if not exists commission numeric check (commission >= 0);
commit;
