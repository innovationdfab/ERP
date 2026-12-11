-- Additive FR31. No existing ERP tables or records are modified.
begin;
create table if not exists public.erp_vendor_followup_settings (
 organization_id uuid not null, vendor_key text not null, enabled boolean not null default false,
 updated_at timestamptz not null default now(), updated_by uuid not null,
 primary key(organization_id,vendor_key)
);
create table if not exists public.erp_vendor_followup_jobs (
 id uuid primary key, organization_id uuid not null, vendor_key text not null, vendor_name text not null,
 po_number text not null, channel text not null check(channel in ('call','message','email')),
 "trigger" text not null check("trigger" in ('manual','scheduled','ai','fallback')),
 question text not null check(length(trim(question)) between 1 and 2000),
 due_at timestamptz not null, created_at timestamptz not null default now(), created_by uuid not null,
 status text not null default 'awaiting_configuration' check(status in ('awaiting_configuration','queued','processing','answered','no_answer','sent','failed','cancelled')),
 attempted_at timestamptz, duration_seconds integer check(duration_seconds>=0), summary text, transcript text,
 promised_at timestamptz, next_followup_at timestamptz, provider_reference text,
 parent_id uuid references public.erp_vendor_followup_jobs(id),
 unique(organization_id,provider_reference)
);
create index if not exists erp_vf_jobs_vendor_idx on public.erp_vendor_followup_jobs(organization_id,vendor_key,created_at desc);
create index if not exists erp_vf_jobs_due_idx on public.erp_vendor_followup_jobs(status,due_at);
alter table public.erp_vendor_followup_settings enable row level security;
alter table public.erp_vendor_followup_jobs enable row level security;
revoke all on public.erp_vendor_followup_settings,public.erp_vendor_followup_jobs from anon,authenticated;
-- Access inherits existing Purchase Orders edit/view, Vendor and GRN view.
create or replace function public.erp_followup_allowed() returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and public.erp_current_org_id() is not null and public.erp_admin_can_page('Purchase Orders','view') and public.erp_admin_can_page('Purchase Orders','edit') and public.erp_admin_can_page('Vendors','view') and public.erp_admin_can_page('GRN','view');
$$;
-- Resolve recipient solely against actual master row. Reject duplicate/missing codes.
create or replace function public.erp_followup_vendor(p_vendor text) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v jsonb; n bigint;
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 select count(*), (jsonb_agg(r)->0) into n,v from public.erp_ui_state s cross join lateral jsonb_array_elements(case when jsonb_typeof(s.payload)='array' then s.payload else '[]'::jsonb end) r where s.organization_id=public.erp_current_org_id() and s.storage_key='dfab-erp-vendors-v2' and r->>0=p_vendor;
 if n<>1 then raise exception 'Vendor master match missing or ambiguous'; end if;
 if exists(select 1 from public.erp_test_record_flags f where f.organization_id=public.erp_current_org_id() and f.storage_key='dfab-erp-vendors-v2' and f.record_ref=p_vendor and (f.is_test or f.archived)) then raise exception 'Test or archived vendor'; end if;
 if upper(trim(coalesce(v->>8,'')))<>'ACTIVE' then raise exception 'Vendor is not active'; end if;
 return v;
end;$$;
create or replace function public.erp_followup_list() returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id();
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 return jsonb_build_object('settings',coalesce((select jsonb_agg(to_jsonb(s) order by s.vendor_key) from public.erp_vendor_followup_settings s where organization_id=org),'[]'::jsonb),'jobs',coalesce((select jsonb_agg(to_jsonb(j) order by j.created_at desc) from public.erp_vendor_followup_jobs j where organization_id=org),'[]'::jsonb));
end;$$;
create or replace function public.erp_followup_enqueue(p_vendor text,p_po text,p_channel text,p_question text,p_due timestamptz,p_id uuid) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); v jsonb; doc jsonb; legacy jsonb; existing public.erp_vendor_followup_jobs%rowtype; party text; st text;
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 v:=public.erp_followup_vendor(p_vendor);
 if p_id is null or p_channel is null or p_channel not in ('call','message','email') or p_po is null or length(trim(p_po)) not between 1 and 150 or p_question is null or length(trim(p_question)) not between 1 and 2000 then raise exception 'Invalid follow-up request'; end if;
 if p_channel='email' and coalesce(v->>5,'') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Valid vendor email required'; end if;
 if p_channel in ('call','message') and length(regexp_replace(coalesce(v->>6,''),'[^0-9]','','g')) not between 10 and 15 then raise exception 'Valid vendor phone required'; end if;
 select * into existing from public.erp_vendor_followup_jobs where id=p_id and organization_id=org;
 if found then if existing.vendor_key=p_vendor and existing.po_number=p_po and existing.channel=p_channel and existing.question=trim(p_question) then return existing.id; else raise exception 'Request ID already used'; end if; end if;
 if p_due is not null and p_due<=now() then raise exception 'Scheduled time must be in the future'; end if;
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
 insert into public.erp_vendor_followup_jobs(id,organization_id,vendor_key,vendor_name,po_number,channel,"trigger",question,due_at,created_by) values(p_id,org,p_vendor,v->>1,p_po,p_channel,case when p_due is null then 'manual' else 'scheduled' end,trim(p_question),coalesce(p_due,now()),auth.uid());
 return p_id;
end;$$;
create or replace function public.erp_followup_set_auto(p_vendor text,p_enabled boolean) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 perform public.erp_followup_vendor(p_vendor);
 if p_enabled is null then raise exception 'Choose AI mode'; end if;
 insert into public.erp_vendor_followup_settings(organization_id,vendor_key,enabled,updated_by) values(public.erp_current_org_id(),p_vendor,p_enabled,auth.uid()) on conflict(organization_id,vendor_key) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now();
end;$$;
create or replace function public.erp_followup_cancel(p_id uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not public.erp_followup_allowed() then raise exception 'Permission denied'; end if;
 update public.erp_vendor_followup_jobs set status='cancelled' where organization_id=public.erp_current_org_id() and id=p_id and status='awaiting_configuration';
 if not found then raise exception 'Request is no longer cancellable'; end if;
end;$$;
revoke all on function public.erp_followup_allowed(),public.erp_followup_vendor(text),public.erp_followup_list(),public.erp_followup_enqueue(text,text,text,text,timestamptz,uuid),public.erp_followup_set_auto(text,boolean),public.erp_followup_cancel(uuid) from public,anon,authenticated;
grant execute on function public.erp_followup_list(),public.erp_followup_enqueue(text,text,text,text,timestamptz,uuid),public.erp_followup_set_auto(text,boolean),public.erp_followup_cancel(uuid) to authenticated;
notify pgrst,'reload schema';
commit;
