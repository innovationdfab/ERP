-- FR35: additive, private history bulk deletion. Requires FR34 SQL.
begin;
create or replace function public.erp_assistant_delete_all() returns integer
language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); u uuid:=auth.uid(); n integer;
begin
 if org is null or u is null or not public.erp_has_permission('ERP.VIEW') then raise exception 'Permission denied'; end if;
 delete from public.erp_assistant_history_fr34 where organization_id=org and user_id=u;
 get diagnostics n=row_count; return n;
end;$$;
revoke all on function public.erp_assistant_delete_all() from public,anon;
grant execute on function public.erp_assistant_delete_all() to authenticated;
notify pgrst,'reload schema';
commit;
