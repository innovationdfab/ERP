-- DFAB OneERP strict seven-fix pass. STAGING FIRST. All changes transactional.
-- No record updates, deletes, RLS changes, new public RPC signatures or renumbering.
-- The installed base function must match the guarded anchors from the supplied project.
BEGIN;
DO $guard$
DECLARE definition text;
BEGIN
 IF to_regprocedure('public.erp_validate_invoice_terms()') IS NULL THEN
  RAISE EXCEPTION 'Invoice terms trigger function is missing. No migration applied. Inspect installed SQL first.';
 END IF;
 definition:=pg_get_functiondef('public.erp_validate_invoice_terms()'::regprocedure);
 IF position('dfab-process-Sales Invoice' in definition)=0 OR position('Invoice due date is required before release' in definition)=0 OR position('Credit Days' in definition)=0 OR NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.erp_ui_state'::regclass AND tgfoid='public.erp_validate_invoice_terms()'::regprocedure AND NOT tgisinternal AND tgenabled<>'D') THEN
  RAISE EXCEPTION 'Unexpected invoice terms trigger revision. No migration applied. Run the read-only diagnostic.';
 END IF;
END $guard$;

-- Canonical header[Due Date] for DC and SI. Read the historic DC label only
-- when canonical key is absent. No mutation of old JSON or assumed due dates.
CREATE OR REPLACE FUNCTION public.erp_validate_invoice_terms()
RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE n text; d jsonb; previous jsonb; due text; days text;
BEGIN
 IF new.storage_key NOT IN ('dfab-process-Sales Invoice','dfab-process-Delivery Challan') THEN RETURN new; END IF;
 IF jsonb_typeof(new.payload)<>'object' THEN RETURN new; END IF;
 FOR n,d IN SELECT * FROM jsonb_each(new.payload) LOOP
  previous:=CASE WHEN tg_op='UPDATE' THEN old.payload->n ELSE NULL END;
  IF d IS NOT DISTINCT FROM previous OR coalesce((d->>'legacy')::boolean,false) THEN CONTINUE; END IF;
  IF new.storage_key='dfab-process-Sales Invoice' THEN
   days:=coalesce(d->'header'->>'Credit Days','');
   IF days<>'' AND (days !~ '^[0-9]{1,4}$' OR days::numeric>3650) THEN RAISE EXCEPTION 'Credit Days must be a whole number from 0 to 3650 (%).',n; END IF;
  END IF;
  IF d->>'status' IN ('DRAFT','REJECTED') THEN CONTINUE; END IF;
  -- Preserve the original historic exemption for untouched terms on an
  -- already released invoice, not on a draft transitioning to release.
  IF new.storage_key='dfab-process-Sales Invoice' AND previous IS NOT NULL AND previous->>'status' NOT IN ('DRAFT','APPROVAL PENDING','REJECTED') AND d->>'status'=previous->>'status' AND NOT (coalesce(d->'header','{}'::jsonb) ? 'Due Date') AND NOT (coalesce(previous->'header','{}'::jsonb) ? 'Due Date') THEN CONTINUE; END IF;
  due:=coalesce(d->'header'->>'Due Date',CASE WHEN new.storage_key='dfab-process-Delivery Challan' AND NOT (coalesce(d->'header','{}'::jsonb) ? 'Due Date') THEN d->'header'->>'Invoice Due Date' END,'');
  IF due !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Invoice due date is required before release (%). Save header Due Date.',n; END IF;
  IF due::date < (d->>'date')::date THEN RAISE EXCEPTION 'Invoice due date cannot precede the document date (%).',n; END IF;
 END LOOP;
 RETURN new;
END; $$;

-- New private helpers. Existing RPC and RLS permission checks remain in place.
CREATE OR REPLACE FUNCTION public.erp_scoped_safe_draft_rejection(d jsonb,o jsonb,action text,p_changes jsonb)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(action='reject' AND o->>'status' IN ('DRAFT','APPROVAL PENDING') AND d->>'status'='REJECTED' AND (d-array['status','history','updatedAt'])=(o-array['status','history','updatedAt']),false) THEN RETURN false; END IF;
 IF EXISTS(SELECT 1 FROM public.erp_ui_state s CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(s.payload)='object' THEN s.payload ELSE '{}'::jsonb END) x
 WHERE s.organization_id=public.erp_current_org_id() AND s.storage_key LIKE 'dfab-process-%' AND x.value->'source'->>'module'=d->>'module' AND x.value->'source'->>'number'=d->>'number' AND x.value->>'status'<>'REJECTED') THEN
  RAISE EXCEPTION 'Downstream documents exist. Resolve them before rejecting this reservation.';
 END IF;
 RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.erp_scoped_safe_draft_rejection(jsonb,jsonb,text,jsonb) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.erp_scoped_validate_indent(d jsonb,src jsonb,collection jsonb,p_changes jsonb)
RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE selected jsonb:=d->'fetch'->'indentSourceQuantities'; sid text; amount text; sl jsonb; child jsonb; l jsonb; product jsonb; reserved numeric; products jsonb;
BEGIN
 IF d->'fetch'->>'indentMaterialMode' IS DISTINCT FROM 'bom-or-manual' OR jsonb_typeof(selected) IS DISTINCT FROM 'object' OR selected='{}'::jsonb THEN
  RAISE EXCEPTION 'Re-fetch the work order and expand its BOM or enter raw materials before saving the indent.';
 END IF;
 FOR sid,amount IN SELECT * FROM jsonb_each_text(selected) LOOP
  SELECT value INTO sl FROM jsonb_array_elements(src->'lines') WHERE value->>'id'=sid;
  IF sl IS NULL OR amount !~ '^[0-9]+([.][0-9]+)?$' OR amount::numeric<=0 THEN RAISE EXCEPTION 'Invalid Purchase Indent source allocation'; END IF;
  reserved:=0;
  FOR child IN SELECT value FROM jsonb_each(collection) WHERE value->>'status'<>'REJECTED' AND value->'source'=d->'source' LOOP
   IF child->'fetch'->>'indentMaterialMode'='bom-or-manual' AND jsonb_typeof(child->'fetch'->'indentSourceQuantities')='object' THEN
    reserved:=reserved+coalesce((child->'fetch'->'indentSourceQuantities'->>sid)::numeric,0);
   ELSE
    SELECT reserved+coalesce(sum((value->>'quantity')::numeric),0) INTO reserved FROM jsonb_array_elements(child->'lines') WHERE value->>'sourceLineId'=sid;
   END IF;
  END LOOP;
  IF reserved>(sl->>'quantity')::numeric+0.000001 THEN RAISE EXCEPTION 'Purchase Indent quantity exceeds available source order quantity'; END IF;
 END LOOP;
 products:=coalesce(public.erp_process_payload('dfab-erp-products-v3',p_changes),'[]'::jsonb);
 FOR l IN SELECT value FROM jsonb_array_elements(d->'lines') LOOP
  SELECT value INTO product FROM jsonb_array_elements(products) WHERE lower(trim(value->>0))=lower(trim(l->>'code')) LIMIT 1;
  IF product IS NULL OR upper(coalesce(product->>2,'')) NOT IN ('RAW MATERIAL','PACKING MATERIAL','CONSUMABLE') OR upper(coalesce(product->>6,'')) IN ('DEACTIVATED','REJECTED') THEN
   RAISE EXCEPTION 'Purchase Indent line % must be an existing raw material, packing material or consumable product.',coalesce(l->>'code',l->>'description');
  END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(src->'lines') s WHERE lower(trim(s->>'code'))=lower(trim(l->>'code')) AND coalesce(trim(l->>'code'),'')<>'' OR lower(trim(s->>'description'))=lower(trim(l->>'description')) AND coalesce(trim(l->>'description'),'')<>'') THEN
   RAISE EXCEPTION 'Purchase Indent cannot contain its source finished item.';
  END IF;
 END LOOP;
END; $$;
REVOKE ALL ON FUNCTION public.erp_scoped_validate_indent(jsonb,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;

-- Permit only a verified passed-QC reference update on an existing open WO.
-- All other linked source details remain immutable under the original guard.
CREATE OR REPLACE FUNCTION public.erp_scoped_is_wo_qc_link(d jsonb,o jsonb,p_changes jsonb)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE kind text; ref text; qc jsonb; ancestor jsonb; parent jsonb; so text; scoped text[]; seen text[]:='{}'; identity text; candidates integer;
BEGIN
 IF o IS NULL OR d->>'module'<>'Work Order' OR o->>'status' IN ('REJECTED','COMPLETED','CLOSED','CANCELLED','TERMINATED','DELIVERED') OR (d-array['header','references','history','updatedAt']) IS DISTINCT FROM (o-array['header','references','history','updatedAt']) THEN RETURN false; END IF;
 FOREACH kind IN ARRAY ARRAY['Inward QC','Outward QC','Inward Quality'] LOOP
  ref:=d->'references'->>kind;
  IF ref IS NULL OR d->'header'->>'Linked QC Reference' IS DISTINCT FROM kind||' · '||ref THEN CONTINUE; END IF;
  IF d->'header' IS DISTINCT FROM coalesce(o->'header','{}'::jsonb)||jsonb_build_object('Linked QC Reference',kind||' · '||ref) OR d->'references' IS DISTINCT FROM coalesce(o->'references','{}'::jsonb)||jsonb_build_object(kind,ref) THEN RETURN false; END IF;
  qc:=public.erp_process_payload('dfab-process-'||kind,p_changes)->ref;
  IF qc IS NULL OR qc->>'status' IS DISTINCT FROM 'PASSED' OR qc->'inspection'->>'result' IS DISTINCT FROM 'Passed' OR NOT public.erp_admin_can_page(kind,'view') THEN RETURN false; END IF;
  ancestor:=qc;
  FOR depth IN 1..64 LOOP
   IF ancestor IS NULL THEN EXIT; END IF;
   identity:=(ancestor->>'module')||':'||(ancestor->>'number');
   IF identity=ANY(seen) THEN RETURN false; END IF;
   seen:=array_append(seen,identity);
   IF ancestor->>'module'='Work Order' THEN RETURN ancestor->>'number'=o->>'number'; END IF;
   IF ancestor->'source'->>'module'='Sales Orders' THEN
    so:=ancestor->'source'->>'number';
    IF jsonb_typeof(ancestor->'fetch'->'indentSourceQuantities')='object' THEN SELECT array_agg(key) INTO scoped FROM jsonb_object_keys(ancestor->'fetch'->'indentSourceQuantities') key;
    ELSE SELECT array_agg(value->>'sourceLineId') FILTER (WHERE value->>'sourceLineId' IS NOT NULL) INTO scoped FROM jsonb_array_elements(coalesce(ancestor->'lines','[]'::jsonb)); END IF;
    EXIT;
   END IF;
   parent:=public.erp_process_payload('dfab-process-'||(ancestor->'source'->>'module'),p_changes)->(ancestor->'source'->>'number');ancestor:=parent;
  END LOOP;
  IF so IS NULL OR o->'source'->>'module' IS DISTINCT FROM 'Sales Orders' OR o->'source'->>'number' IS DISTINCT FROM so THEN RETURN false; END IF;
  IF coalesce(cardinality(scoped),0)>0 THEN RETURN EXISTS(SELECT 1 FROM jsonb_array_elements(o->'lines') l WHERE l->>'sourceLineId'=ANY(scoped)); END IF;
  -- Older records lacking source line IDs: only an unambiguous sole open WO.
  SELECT count(*) INTO candidates FROM jsonb_each(coalesce(public.erp_process_payload('dfab-process-Work Order',p_changes),'{}'::jsonb)) x WHERE x.value->'source'->>'module'='Sales Orders' AND x.value->'source'->>'number'=so AND x.value->>'status' NOT IN ('REJECTED','COMPLETED','CLOSED','CANCELLED','TERMINATED','DELIVERED');
  RETURN candidates=1;
 END LOOP;
 RETURN false;
END; $$;
REVOKE ALL ON FUNCTION public.erp_scoped_is_wo_qc_link(jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;

DO $patch$
DECLARE target regprocedure; definition text; previous text; old_part text; new_part text;
BEGIN
 target:=coalesce(to_regprocedure('public.erp_commit_process_base_v2(jsonb,jsonb,text)'),to_regprocedure('public.erp_commit_process(jsonb,jsonb,text)'));
 IF target IS NULL THEN RAISE EXCEPTION 'ERP commit function missing. No migration applied.'; END IF;
 definition:=pg_get_functiondef(target);
 old_part:=$old$if d->>'status'<>'DRAFT' and (trim$old$;
 new_part:=$new$if d->>'status'<>'DRAFT' and not public.erp_scoped_safe_draft_rejection(d,o,p_action,p_changes) and (trim$new$;
 IF position(new_part in definition)=0 THEN
  IF position(old_part in definition)=0 OR (length(definition)-length(replace(definition,old_part,'')))<>length(old_part) THEN RAISE EXCEPTION 'ERP commit revision differs at guarded patch. No migration applied. Run diagnostic.'; END IF;
  definition:=replace(definition,old_part,new_part);
 END IF;
 old_part:=$old$if o is not null and (d-array['status','history','updatedAt'])<>(o-array['status','history','updatedAt']) and exists($old$;
 new_part:=$new$if o is not null and (d-array['status','history','updatedAt'])<>(o-array['status','history','updatedAt']) and not public.erp_scoped_is_wo_qc_link(d,o,p_changes) and exists($new$;
 IF position(new_part in definition)=0 THEN
  IF position(old_part in definition)=0 OR (length(definition)-length(replace(definition,old_part,'')))<>length(old_part) THEN RAISE EXCEPTION 'ERP commit revision differs at guarded patch. No migration applied. Run diagnostic.'; END IF;
  definition:=replace(definition,old_part,new_part);
 END IF;
 old_part:=$old$if d->'source' is not null then$old$;
 new_part:=$new$if d->'source' is not null and not public.erp_scoped_safe_draft_rejection(d,o,p_action,p_changes) then$new$;
 IF position(new_part in definition)=0 THEN
  IF position(old_part in definition)=0 OR (length(definition)-length(replace(definition,old_part,'')))<>length(old_part) THEN RAISE EXCEPTION 'ERP commit revision differs at guarded patch. No migration applied. Run diagnostic.'; END IF;
  definition:=replace(definition,old_part,new_part);
 END IF;
 old_part:=$old$    for l in select * from jsonb_array_elements(d->'lines') loop
     select value into sl from jsonb_array_elements(src->'lines') where value->>'id'=l->>'sourceLineId';
     if sl is null or l->>'rootLineId' is distinct from coalesce(sl->>'rootLineId',sl->>'id') or l->>'code' is distinct from sl->>'code' or l->>'uom' is distinct from sl->>'uom' then raise exception 'Fetched line identity or product mismatch';end if;
     reserved:=0;
     for other in select value from jsonb_each(new_payload) loop
      if other->>'status'<>'REJECTED' and other->'source'=d->'source' then
       select reserved+coalesce(sum((value->>'quantity')::numeric),0) into reserved from jsonb_array_elements(other->'lines') where value->>'sourceLineId'=sl->>'id';
      end if;
     end loop;
     if reserved>(sl->>'quantity')::numeric+0.000001 then raise exception 'Fetched quantity exceeds pending source quantity';end if;
    end loop;$old$;
 new_part:=$new$    if module='Purchase Indents' and src->>'module' in ('Sales Orders','Work Order') then
     perform public.erp_scoped_validate_indent(d,src,new_payload,p_changes);
    else
    for l in select * from jsonb_array_elements(d->'lines') loop
     select value into sl from jsonb_array_elements(src->'lines') where value->>'id'=l->>'sourceLineId';
     if sl is null or l->>'rootLineId' is distinct from coalesce(sl->>'rootLineId',sl->>'id') or l->>'code' is distinct from sl->>'code' or l->>'uom' is distinct from sl->>'uom' then raise exception 'Fetched line identity or product mismatch';end if;
     reserved:=0;
     for other in select value from jsonb_each(new_payload) loop
      if other->>'status'<>'REJECTED' and other->'source'=d->'source' then
       select reserved+coalesce(sum((value->>'quantity')::numeric),0) into reserved from jsonb_array_elements(other->'lines') where value->>'sourceLineId'=sl->>'id';
      end if;
     end loop;
     if reserved>(sl->>'quantity')::numeric+0.000001 then raise exception 'Fetched quantity exceeds pending source quantity';end if;
    end loop;
    end if;$new$;
 IF position(new_part in definition)=0 THEN
  IF position(old_part in definition)=0 OR (length(definition)-length(replace(definition,old_part,'')))<>length(old_part) THEN RAISE EXCEPTION 'ERP commit revision differs at guarded patch. No migration applied. Run diagnostic.'; END IF;
  definition:=replace(definition,old_part,new_part);
 END IF;
 IF position('erp_scoped_validate_indent' in definition)=0 OR position('erp_scoped_is_wo_qc_link' in definition)=0 OR position('erp_scoped_safe_draft_rejection' in definition)=0 THEN RAISE EXCEPTION 'Guarded ERP patch verification failed'; END IF;
 EXECUTE definition;
END $patch$;
NOTIFY pgrst,'reload schema';
COMMIT;
