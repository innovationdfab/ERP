-- Requires FR31. Dedicated test contact; never creates a Vendor Master or PO record.
-- For a multi-organization project replace NULL below with the intended organization UUID.
begin;
create table if not exists public.erp_vendor_followup_test_contact (
 organization_id uuid primary key references public.erp_organizations(id),
 vendor_key text not null check(vendor_key='__followup_test_kabil__'),
 vendor_name text not null, phone text not null, email text not null
);
alter table public.erp_vendor_followup_test_contact enable row level security;
revoke all on public.erp_vendor_followup_test_contact from public,anon,authenticated;
alter table public.erp_vendor_followup_jobs add column if not exists is_test boolean not null default false;
do $$
declare target_org uuid:=NULL; active_count integer;
begin
 if target_org is null then
 select count(*) into active_count from public.erp_organizations where active;
 if active_count<>1 then raise exception 'Specify target_org UUID for a multi-organization or empty project'; end if;
 select id into target_org from public.erp_organizations where active;
 end if;
 if not exists(select 1 from public.erp_organizations where id=target_org and active) then raise exception 'Active organization not found'; end if;
 insert into public.erp_vendor_followup_test_contact(organization_id,vendor_key,vendor_name,phone,email)
 values(target_org,'__followup_test_kabil__','Kabil','+918428866121','kabilkabil054@gmail.com') on conflict(organization_id) do nothing;
end $$;
-- Test jobs must remain separately routed by the future agent; never dispatch them through production automation.
create or replace function public.erp_followup_list() returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id();
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 return jsonb_build_object('test_vendor',(select jsonb_build_object('key',t.vendor_key,'name',t.vendor_name,'phone',t.phone,'email',t.email,'is_test',true) from public.erp_vendor_followup_test_contact t where t.organization_id=org),'settings',coalesce((select jsonb_agg(to_jsonb(s) order by s.vendor_key) from public.erp_vendor_followup_settings s where organization_id=org),'[]'::jsonb),'jobs',coalesce((select jsonb_agg(to_jsonb(j) order by j.created_at desc) from public.erp_vendor_followup_jobs j where organization_id=org),'[]'::jsonb));
end;$$;
create or replace function public.erp_followup_enqueue(p_vendor text,p_po text,p_channel text,p_question text,p_due timestamptz,p_id uuid) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); v jsonb; doc jsonb; legacy jsonb; existing public.erp_vendor_followup_jobs%rowtype; party text; st text; fixture public.erp_vendor_followup_test_contact%rowtype; testing boolean:=false;
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 if p_vendor='__followup_test_kabil__' then
 select * into fixture from public.erp_vendor_followup_test_contact where organization_id=org and vendor_key=p_vendor;
 if not found or p_po is distinct from 'TEST-FOLLOWUP-001' then raise exception 'Invalid test contact or reference'; end if;
 testing:=true;
 v:=jsonb_build_array(fixture.vendor_key,fixture.vendor_name,'','','',fixture.email,fixture.phone,'','Active');
 else v:=public.erp_followup_vendor(p_vendor); end if;
 if p_id is null or p_channel is null or p_channel not in ('call','message','email') or p_po is null or length(trim(p_po)) not between 1 and 150 or p_question is null or length(trim(p_question)) not between 1 and 2000 then raise exception 'Invalid follow-up request'; end if;
 if p_channel='email' and coalesce(v->>5,'') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Valid vendor email required'; end if;
 if p_channel in ('call','message') and length(regexp_replace(coalesce(v->>6,''),'[^0-9]','','g')) not between 10 and 15 then raise exception 'Valid vendor phone required'; end if;
 select * into existing from public.erp_vendor_followup_jobs where id=p_id and organization_id=org;
 if found then if existing.vendor_key=p_vendor and existing.po_number=p_po and existing.channel=p_channel and existing.question=trim(p_question) then return existing.id; else raise exception 'Request ID already used'; end if; end if;
 if p_due is not null and p_due<=now() then raise exception 'Scheduled time must be in the future'; end if;
 if not testing then
 select payload->p_po into doc from public.erp_ui_state where organization_id=org and storage_key='dfab-process-Purchase Orders';
 if doc is null then
 select r into legacy from public.erp_ui_state s cross join lateral jsonb_array_elements(case when jsonb_typeof(s.payload)='array' then s.payload else '[]'::jsonb end) r where s.organization_id=org and s.storage_key='dfab-erp-Purchase Orders' and r->>0=p_po limit 1;
 party:=legacy->>1; st:=legacy->>5;
 else
 party:=doc->>'party'; st:=doc->>'status';
 if coalesce(doc->>'is_test','false')='true' then raise exception 'Test purchase orders cannot be contacted'; end if;
 end if;
 if exists(select 1 from public.erp_test_record_flags f where f.organization_id=org and f.storage_key in ('dfab-process-Purchase Orders','dfab-erp-Purchase Orders') and f.record_ref=p_po and (f.is_test or f.archived)) then raise exception 'Test or archived purchase order'; end if;
 if party is null or lower(trim(party)) not in (lower(trim(v->>0)),lower(trim(v->>1))) or upper(trim(coalesce(st,''))) not in ('APPROVED','SENT','PARTIALLY RECEIVED') then raise exception 'Purchase order is not an eligible ongoing order for this vendor'; end if;
 end if;
 insert into public.erp_vendor_followup_jobs(id,organization_id,vendor_key,vendor_name,po_number,channel,"trigger",question,due_at,created_by,is_test) values(p_id,org,p_vendor,v->>1,p_po,p_channel,case when p_due is null then 'manual' else 'scheduled' end,trim(p_question),coalesce(p_due,now()),auth.uid(),testing);
 return p_id;
end;$$;
create or replace function public.erp_followup_set_auto(p_vendor text,p_enabled boolean) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 if p_vendor='__followup_test_kabil__' then
 if not exists(select 1 from public.erp_vendor_followup_test_contact where organization_id=public.erp_current_org_id() and vendor_key=p_vendor) then raise exception 'Test contact not configured'; end if;
 else perform public.erp_followup_vendor(p_vendor); end if;
 if p_enabled is null then raise exception 'Choose AI mode'; end if;
 insert into public.erp_vendor_followup_settings(organization_id,vendor_key,enabled,updated_by) values(public.erp_current_org_id(),p_vendor,p_enabled,auth.uid()) on conflict(organization_id,vendor_key) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now();
end;$$;

notify pgrst,'reload schema';
commit;
