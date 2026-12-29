# CRM preview
The default build runs on fictional records stored under golden-demo-v2 in the current browser. Clear this key and refresh to reset. Never enter personal details. Contact links open external apps. The demo does not submit to n8n.

## Staff staging
Use a separate staging deployment. Compare the leads table to src/hooks/useLeads.ts and review all grants, policies and existing n8n access before applying supabase/staff-review.sql once. The script removes anonymous table grants and may break the original dashboard. Use a unique lead_id, numeric budget and nullable date next_follow_up_at. Apply crm-columns.sql on staging first. The optional follow_up_time uses Dubai time. External schedulers must clear follow_up_time and follow_up_completed_at when replacing a task. Staff share one agency. Provision accounts with admin-managed crm_staff=true in app_metadata. Test an unauthorized account and signed-out access too.

Build with VITE_CRM_MODE=staff, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_N8N_LEAD_INTAKE_URL. All VITE settings are public. Use a protected intake gateway with its own authorization before enabling real submissions. Never expose service credentials. Check webhook success and refresh after intake. Query results are subject to the Supabase row cap.

## Acceptance
Add a fictional lead, open it, change agent, notes and stage, schedule a Dubai time and refresh. Reschedule from Follow-ups, complete and reload. One current follow-up per lead is supported. Scheduling another replaces the previous completion. Verify closed sale and commission totals independently of budget, and export filtered CSV.
