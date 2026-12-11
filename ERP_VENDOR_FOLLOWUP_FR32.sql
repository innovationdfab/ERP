-- FR32: requires the FR31 combined migration. Only follow-up records are affected.
begin;
alter table public.erp_vendor_followup_jobs add column if not exists deleted_at timestamptz;
alter table public.erp_vendor_followup_jobs add column if not exists deleted_by uuid;
-- Logical deletion: cancel queued requests atomically; preserve attempted communications and audit fields.
create or replace function public.erp_followup_delete(p_ids uuid[]) returns integer
language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); expected integer; affected integer;
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 if p_ids is null or cardinality(p_ids)=0 or array_position(p_ids,null::uuid) is not null then raise exception 'Select follow-up records'; end if;
 select count(distinct x) into expected from unnest(p_ids) as u(x);
 update public.erp_vendor_followup_jobs
 set deleted_at=now(), deleted_by=auth.uid(),
 status=case when status in ('awaiting_configuration','queued') then 'cancelled' else status end
 where organization_id=org and id=any(p_ids) and deleted_at is null
 and status in ('awaiting_configuration','queued','answered','no_answer','sent','failed','cancelled');
 get diagnostics affected=row_count;
 if affected<>expected then raise exception 'Some records are unavailable or processing. Refresh and select again.'; end if;
 return affected;
end;$$;
revoke all on function public.erp_followup_delete(uuid[]) from public,anon,authenticated;
grant execute on function public.erp_followup_delete(uuid[]) to authenticated;
notify pgrst,'reload schema';
commit;
