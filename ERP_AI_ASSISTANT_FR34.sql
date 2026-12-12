-- FR34: additive private assistant history. No business transaction changes.
begin;
create table if not exists public.erp_assistant_history_fr34 (
 id uuid primary key, organization_id uuid not null, user_id uuid not null,
 created_at timestamptz not null default clock_timestamp(), payload bytea not null check(octet_length(payload) between 20 and 100000)
);
create index if not exists erp_assistant_history_fr34_owner_idx on public.erp_assistant_history_fr34(organization_id,user_id,created_at desc);
alter table public.erp_assistant_history_fr34 enable row level security;
revoke all on public.erp_assistant_history_fr34 from public,anon,authenticated;
create table if not exists public.erp_assistant_rate_fr34(organization_id uuid not null,user_id uuid not null,day date not null,calls integer not null default 0,primary key(organization_id,user_id,day));
alter table public.erp_assistant_rate_fr34 enable row level security;
revoke all on public.erp_assistant_rate_fr34 from public,anon,authenticated;
create or replace function public.erp_assistant_rate_limit() returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); u uuid:=auth.uid(); n integer;
begin if org is null or u is null or not public.erp_has_permission('ERP.VIEW') then raise exception 'Permission denied'; end if;
 insert into public.erp_assistant_rate_fr34 values(org,u,(now() at time zone 'Asia/Kolkata')::date,1) on conflict(organization_id,user_id,day) do update set calls=erp_assistant_rate_fr34.calls+1 where erp_assistant_rate_fr34.calls<100 returning calls into n; return n is not null; end;$$;
create or replace function public.erp_assistant_save(p_id uuid,p_payload text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id(); u uuid:=auth.uid(); b bytea;
begin if org is null or u is null or not public.erp_has_permission('ERP.VIEW') then raise exception 'Permission denied'; end if;
 if p_id is null or p_payload is null or length(p_payload)>133336 then raise exception 'Invalid history entry'; end if;
 b:=decode(p_payload,'base64'); if octet_length(b)<20 or substring(b from 1 for 2)<>decode('1f8b','hex') then raise exception 'Gzip history required'; end if;
 insert into public.erp_assistant_history_fr34(id,organization_id,user_id,payload) values(p_id,org,u,b) on conflict(id) do nothing;
 if not exists(select 1 from public.erp_assistant_history_fr34 where id=p_id and organization_id=org and user_id=u and payload=b) then raise exception 'History ID conflict'; end if; return p_id; end;$$;
create or replace function public.erp_assistant_history(p_before timestamptz default null) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id();u uuid:=auth.uid();
begin if org is null or u is null or not public.erp_has_permission('ERP.VIEW') then raise exception 'Permission denied';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'created_at',created_at,'payload',replace(encode(payload,'base64'),E'\n','')) order by created_at desc) from (select * from public.erp_assistant_history_fr34 where organization_id=org and user_id=u and (p_before is null or created_at<p_before) order by created_at desc limit 30) x),'[]'::jsonb);end;$$;
create or replace function public.erp_assistant_delete(p_id uuid) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare org uuid:=public.erp_current_org_id();u uuid:=auth.uid();
begin if org is null or u is null or not public.erp_has_permission('ERP.VIEW') then raise exception 'Permission denied';end if;delete from public.erp_assistant_history_fr34 where id=p_id and organization_id=org and user_id=u;return found;end;$$;
revoke all on function public.erp_assistant_rate_limit(),public.erp_assistant_save(uuid,text),public.erp_assistant_history(timestamptz),public.erp_assistant_delete(uuid) from public,anon;
grant execute on function public.erp_assistant_rate_limit(),public.erp_assistant_save(uuid,text),public.erp_assistant_history(timestamptz),public.erp_assistant_delete(uuid) to authenticated;
notify pgrst,'reload schema';commit;
