-- DFAB OneERP v3: remove circular inbound-QC gate only for Work Order release.
-- Staging first. This does not touch existing rows, numbers, RLS, or other modules.
-- The body is copied from the installed function, preserving other checks and grants.
begin;
do $fix$
declare original text; patched text;
  old_guard constant text := 'module=''Work Order'' or module=''Sales Orders'' and d->>''flow''=''labour'' or module in (''Delivery Challan'',''Job Work Return DC'')';
  new_guard constant text := 'module=''Sales Orders'' and d->>''flow''=''labour'' or module in (''Delivery Challan'',''Job Work Return DC'')';
begin
 select pg_get_functiondef('public.erp_commit_process(jsonb,jsonb,text)'::regprocedure) into original;
 if original is null or position(old_guard in original)=0 then
   raise exception 'ERP commit function has changed. No migration applied; inspect release gate and update this migration for the installed revision.';
 end if;
 patched := replace(original,old_guard,new_guard);
 if patched=original then raise exception 'Release gate was not patched';end if;
 -- A rejection releases reservations even when an old draft lacks assignment details.
 if position('if d->>''status''<>''DRAFT'' and' in patched)=0 then
   raise exception 'ERP assignment gate has changed. No migration applied.';
 end if;
 patched := replace(patched,
   'if d->>''status''<>''DRAFT'' and',
   'if d->>''status'' not in (''DRAFT'',''REJECTED'') and');
 -- A source-less orphaned draft can be rejected by an administrator, never released.
 if position('if d->''source'' is not null then' in patched)=0 then
   raise exception 'ERP source validation has changed. No migration applied.';
 end if;
 patched := replace(patched,
   'if d->''source'' is not null then',
   'if d->''source'' is not null and d->>''status''<>''REJECTED'' then');
 execute patched;
end $fix$;
commit;
