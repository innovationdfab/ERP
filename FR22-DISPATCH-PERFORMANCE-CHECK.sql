-- Read-only. Run in Supabase SQL Editor. For pg_stat_activity, run from a second tab while Approve is spinning.
-- Does not alter role timeouts, RPCs, permissions or data.
select current_setting('statement_timeout') as sql_editor_statement_timeout,
       current_setting('lock_timeout') as sql_editor_lock_timeout;
select rolname, rolconfig from pg_roles where rolname in ('authenticated','authenticator','postgres');
select p.oid::regprocedure as routine,p.proconfig as function_settings
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('erp_commit_process','erp_commit_process_base_v2','erp_commit_process_numbered','erp_get_ui_state','erp_put_ui_state','erp_process_stock','erp_validate_invoice_terms','erp_commit_dispatch_fr22','erp_commit_dispatch_numbered_fr22')
order by p.proname,p.oid;
-- Active waits and blocking PIDs; deliberately omit SQL text because document payloads can contain sensitive data.
select pid,usename,state,now()-query_start as elapsed,wait_event_type,wait_event,pg_blocking_pids(pid) as blockers
from pg_stat_activity
where pid<>pg_backend_pid() and state<>'idle' and query ~* 'erp_commit_process|erp_get_ui_state|erp_put_ui_state'
order by query_start;
