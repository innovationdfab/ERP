-- DFAB OneERP: additive test record isolation (staging first).
-- Requires ERP_ADMIN_CONTROL.sql (erp_admin_is_admin, erp_current_org_id).
-- Does not modify any business tables, document numbers, audit rows or RPC contracts.
begin;

create table if not exists public.erp_test_record_flags (
 organization_id uuid not null references public.erp_organizations(id) on delete cascade,
 storage_key text not null check (storage_key ~ '^dfab-[a-zA-Z0-9 /_.-]+$'),
 record_ref text not null check (length(trim(record_ref)) between 1 and 300),
 is_test boolean not null default false,
 archived boolean not null default false,
 updated_by uuid not null references auth.users(id),
 updated_at timestamptz not null default now(),
 primary key (organization_id,storage_key,record_ref),
 constraint erp_test_only_archive check (not archived or is_test)
);
create index if not exists erp_test_record_flags_org_state_idx
 on public.erp_test_record_flags (organization_id,is_test,archived);
alter table public.erp_test_record_flags enable row level security;
-- No direct writes from browsers. Only the audited admin RPC below may change flags.
revoke all on public.erp_test_record_flags from public, anon, authenticated;

create or replace function public.erp_list_test_record_flags()
returns table(storage_key text,record_ref text,is_test boolean,archived boolean)
language plpgsql stable security definer set search_path=public as $$
declare v_org uuid := public.erp_current_org_id();
begin
 if auth.uid() is null or v_org is null then
   raise exception 'Active ERP session required' using errcode='42501';
 end if;
 return query select f.storage_key,f.record_ref,f.is_test,f.archived
   from public.erp_test_record_flags f where f.organization_id=v_org;
end; $$;

create or replace function public.erp_admin_set_test_record_flag(
  p_storage_key text,p_record_ref text,p_is_test boolean,p_archived boolean
) returns void language plpgsql security definer set search_path=public as $$
declare v_org uuid := public.erp_current_org_id();
begin
 if auth.uid() is null or v_org is null or not public.erp_admin_is_admin() then
   raise exception 'Administrator access required' using errcode='42501';
 end if;
 if p_storage_key is null or p_storage_key !~ '^dfab-[a-zA-Z0-9 /_.-]+$'
    or p_record_ref is null or length(trim(p_record_ref)) not between 1 and 300 then
   raise exception 'Invalid test-record identity' using errcode='22023';
 end if;
 if coalesce(p_archived,false) and not coalesce(p_is_test,false) then
   raise exception 'Only flagged test records can be archived' using errcode='22023';
 end if;
 insert into public.erp_test_record_flags
  (organization_id,storage_key,record_ref,is_test,archived,updated_by,updated_at)
 values (v_org,p_storage_key,trim(p_record_ref),coalesce(p_is_test,false),coalesce(p_archived,false),auth.uid(),now())
 on conflict (organization_id,storage_key,record_ref)
 do update set is_test=excluded.is_test,archived=excluded.archived,
 updated_by=excluded.updated_by,updated_at=excluded.updated_at;
end; $$;

revoke all on function public.erp_list_test_record_flags() from public,anon;
revoke all on function public.erp_admin_set_test_record_flag(text,text,boolean,boolean) from public,anon;
grant execute on function public.erp_list_test_record_flags() to authenticated;
grant execute on function public.erp_admin_set_test_record_flag(text,text,boolean,boolean) to authenticated;
commit;
