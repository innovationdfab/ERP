-- FR28: additive, organization/user-scoped notification history and verified logins.
-- Install FR27's pending-task reader first. Existing business records are not rewritten.
BEGIN;
DO $$ BEGIN
 IF to_regprocedure('public.erp_pending_task_snapshot_fr27(boolean,text)') IS NULL THEN
  RAISE EXCEPTION 'Install FR27 Employee Pending Setup SQL first.';
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.erp_fr28_notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.erp_organizations(id) ON DELETE CASCADE,
 recipient uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 actor uuid,
 event_key text NOT NULL,
 module text NOT NULL,
 document_no text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('assigned','reassigned','reassigned_away','approval_required','approved','rejected','overdue')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 read_at timestamptz,
 UNIQUE(organization_id,recipient,event_key)
);
ALTER TABLE public.erp_fr28_notifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.erp_fr28_notifications FROM PUBLIC,anon,authenticated;
CREATE INDEX IF NOT EXISTS erp_fr28_notifications_recipient_idx ON public.erp_fr28_notifications(organization_id,recipient,created_at DESC);
CREATE INDEX IF NOT EXISTS erp_fr28_notifications_document_idx ON public.erp_fr28_notifications(organization_id,module,document_no,kind,created_at DESC);
CREATE INDEX IF NOT EXISTS erp_fr28_notifications_unread_idx ON public.erp_fr28_notifications(organization_id,recipient,created_at DESC) WHERE read_at IS NULL;

-- Only active ERP profiles linked to actual non-banned Auth logins and active ERP roles.
CREATE OR REPLACE FUNCTION public.erp_fr28_active_logins(p_org uuid)
RETURNS TABLE(user_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT p.user_id FROM public.erp_profiles p JOIN auth.users u ON u.id=p.user_id
 WHERE p.organization_id=p_org AND p.active AND u.deleted_at IS NULL
   AND (u.banned_until IS NULL OR u.banned_until<=now())
   AND EXISTS(SELECT 1 FROM public.erp_user_roles ur JOIN public.erp_roles r ON r.id=ur.role_id
     JOIN public.erp_role_permissions rp ON rp.role_id=r.id
     WHERE ur.user_id=p.user_id AND r.organization_id=p_org AND r.active AND rp.permission_code='ERP.VIEW');
$$;
REVOKE ALL ON FUNCTION public.erp_fr28_active_logins(uuid) FROM PUBLIC,anon,authenticated;

-- Resolve a historical identifier only when it belongs unambiguously to one login.
CREATE OR REPLACE FUNCTION public.erp_fr28_resolve_login(p_org uuid,p_value text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 WITH candidates AS (
  SELECT DISTINCT p.user_id FROM public.erp_profiles p WHERE p.organization_id=p_org
  AND nullif(btrim(p_value),'') IS NOT NULL
  AND lower(btrim(p_value)) IN (lower(p.user_id::text),lower(btrim(p.email)),lower(split_part(btrim(p.email),'@',1)))
 ) SELECT c.user_id FROM candidates c JOIN public.erp_fr28_active_logins(p_org) a ON a.user_id=c.user_id
 WHERE (SELECT count(*) FROM candidates)=1;
$$;
REVOKE ALL ON FUNCTION public.erp_fr28_resolve_login(uuid,text) FROM PUBLIC,anon,authenticated;

-- Insert only a small event record when a saved document's actual assignment/status changes.
-- A notification subsystem failure must never abort a production transaction.
CREATE OR REPLACE FUNCTION public.erp_fr28_notify_saved_document()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE prior jsonb:='{}'::jsonb; d record; old_doc jsonb; v_page text; recipient_id uuid; old_recipient uuid; actor_id uuid:=auth.uid(); current_status text; old_status text; event_kind text; event_seed text;
BEGIN
 IF actor_id IS NULL OR jsonb_typeof(NEW.payload)<>'object' OR NEW.storage_key NOT LIKE 'dfab-process-%' THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' THEN IF NEW.payload IS NOT DISTINCT FROM OLD.payload THEN RETURN NEW; END IF; prior:=coalesce(OLD.payload,'{}'::jsonb); END IF;
 v_page:=substr(NEW.storage_key,length('dfab-process-')+1);
 IF NOT EXISTS(SELECT 1 FROM public.erp_admin_storage_map m WHERE m.storage_key=NEW.storage_key AND m.page=v_page) THEN RETURN NEW; END IF;
 FOR d IN SELECT key,value FROM jsonb_each(NEW.payload) WHERE value IS DISTINCT FROM prior->key LOOP
  IF jsonb_typeof(d.value)<>'object' OR d.value->>'module' IS DISTINCT FROM v_page OR d.value->>'number' IS DISTINCT FROM d.key OR d.key='__ERP_PENDING_NUMBER__' THEN CONTINUE; END IF;
  IF coalesce(d.value->>'is_test','false')='true' OR coalesce(d.value->>'archived','false')='true'
   OR upper(coalesce(d.value->>'party','')) IN ('QA TEST CUSTOMER - DO NOT PROCESS','QA TEST VENDOR - DO NOT ORDER')
   OR upper(d.key) IN ('SQ/26-27/00001','QT/26/0098','QT/26/0099','DC/26/0750','WK/26-27/00001')
   OR EXISTS(SELECT 1 FROM public.erp_test_record_flags f WHERE f.organization_id=NEW.organization_id AND f.record_ref=d.key AND f.storage_key IN (NEW.storage_key,CASE WHEN v_page='Sales Invoice' THEN 'dfab-erp-sales-invoices-v2' ELSE 'dfab-erp-'||v_page END) AND (f.is_test OR f.archived)) THEN CONTINUE; END IF;
  old_doc:=prior->d.key;
  current_status:=upper(btrim(coalesce(d.value->>'status','')));old_status:=upper(btrim(coalesce(old_doc->>'status','')));
  recipient_id:=public.erp_fr28_resolve_login(NEW.organization_id,coalesce(d.value->'assignment'->>'user',d.value->'header'->>'Next Task Assigned to'));
  old_recipient:=public.erp_fr28_resolve_login(NEW.organization_id,coalesce(old_doc->'assignment'->>'user',old_doc->'header'->>'Next Task Assigned to'));
  event_seed:=md5(jsonb_build_array(v_page,d.key,txid_current(),d.value->>'updatedAt',current_status,recipient_id,old_recipient)::text);
  IF recipient_id IS DISTINCT FROM old_recipient THEN
   IF recipient_id IS NOT NULL AND current_status NOT IN ('REJECTED','CANCELLED','CANCELED','CLOSED','COMPLETED','PAID','SETTLED','VOID') THEN
    event_kind:=CASE WHEN old_recipient IS NULL THEN 'assigned' ELSE 'reassigned' END;
    INSERT INTO public.erp_fr28_notifications(organization_id,recipient,actor,event_key,module,document_no,kind)
    VALUES(NEW.organization_id,recipient_id,actor_id,event_seed||':'||event_kind,v_page,d.key,event_kind) ON CONFLICT DO NOTHING;
   END IF;
   IF old_recipient IS NOT NULL THEN
    INSERT INTO public.erp_fr28_notifications(organization_id,recipient,actor,event_key,module,document_no,kind)
    VALUES(NEW.organization_id,old_recipient,actor_id,event_seed||':away',v_page,d.key,'reassigned_away') ON CONFLICT DO NOTHING;
   END IF;
  END IF;
  IF current_status IS DISTINCT FROM old_status AND current_status IN ('APPROVAL PENDING','PENDING APPROVAL') THEN
   INSERT INTO public.erp_fr28_notifications(organization_id,recipient,actor,event_key,module,document_no,kind)
   SELECT NEW.organization_id,a.user_id,actor_id,event_seed||':approval',v_page,d.key,'approval_required'
   FROM public.erp_fr28_active_logins(NEW.organization_id) a WHERE a.user_id<>actor_id AND EXISTS(
    SELECT 1 FROM public.erp_user_roles ur JOIN public.erp_roles r ON r.id=ur.role_id
    WHERE ur.user_id=a.user_id AND r.organization_id=NEW.organization_id AND r.active AND (
     (r.code='ADMIN' AND EXISTS(SELECT 1 FROM public.erp_role_permissions rp WHERE rp.role_id=r.id AND rp.permission_code='SYSTEM.ADMIN'))
     OR EXISTS(SELECT 1 FROM public.erp_admin_module_rights m WHERE m.role_id=r.id AND m.page=v_page AND m.can_view AND m.can_approve)))
   ON CONFLICT DO NOTHING;
  ELSIF current_status IS DISTINCT FROM old_status AND current_status IN ('APPROVED','RELEASED','PASSED','REJECTED') THEN
   event_kind:=CASE WHEN current_status='REJECTED' THEN 'rejected' ELSE 'approved' END;
   INSERT INTO public.erp_fr28_notifications(organization_id,recipient,actor,event_key,module,document_no,kind)
   SELECT DISTINCT NEW.organization_id,a.user_id,actor_id,event_seed||':'||event_kind,v_page,d.key,event_kind
   FROM public.erp_fr28_active_logins(NEW.organization_id) a WHERE a.user_id<>actor_id AND (
    a.user_id IN (recipient_id,old_recipient,public.erp_fr28_resolve_login(NEW.organization_id,d.value->'assignedTo'->>'user'))
    OR a.user_id=(SELECT n.actor FROM public.erp_fr28_notifications n WHERE n.organization_id=NEW.organization_id AND n.module=v_page AND n.document_no=d.key AND n.kind='approval_required' ORDER BY n.created_at DESC LIMIT 1))
   ON CONFLICT DO NOTHING;
  END IF;
 END LOOP;
 RETURN NEW;
EXCEPTION WHEN OTHERS THEN
 RAISE WARNING 'FR28 notification recording failed (SQLSTATE %)',SQLSTATE;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.erp_fr28_notify_saved_document() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS trg_erp_fr28_notification_events ON public.erp_ui_state;
CREATE TRIGGER trg_erp_fr28_notification_events AFTER INSERT OR UPDATE OF payload ON public.erp_ui_state
 FOR EACH ROW WHEN (NEW.storage_key LIKE 'dfab-process-%') EXECUTE FUNCTION public.erp_fr28_notify_saved_document();

-- Combine the old personal task snapshot with the new unread event history. The
-- existing revision logic still skips unchanged document expansion.
CREATE OR REPLACE FUNCTION public.erp_pending_task_snapshot_fr28(p_include_directory boolean DEFAULT false,p_revision text DEFAULT NULL,p_overdue jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE v_org uuid:=public.erp_current_org_id(); v_user uuid:=auth.uid(); base jsonb; result_rows jsonb; unread integer; item jsonb; doc jsonb; module_name text; doc_no text; due text; local_today text:=to_char(now() AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD');
BEGIN
 IF v_user IS NULL OR v_org IS NULL OR NOT public.erp_has_permission('ERP.VIEW') OR NOT EXISTS(SELECT 1 FROM public.erp_fr28_active_logins(v_org) a WHERE a.user_id=v_user) THEN RAISE EXCEPTION 'Verified ERP login required' USING ERRCODE='42501'; END IF;
 base:=public.erp_pending_task_snapshot_fr27(p_include_directory,p_revision);
 IF p_include_directory THEN
  base:=jsonb_set(base,'{directory}',coalesce((SELECT jsonb_agg(e) FROM jsonb_array_elements(coalesce(base->'directory','[]'::jsonb)) e JOIN public.erp_fr28_active_logins(v_org) a ON a.user_id::text=e->>'id'),'[]'::jsonb));
 END IF;
 -- Client sends only its still-actionable overdue tasks from the previous revision.
 -- When the revision changed, wait for its newly computed list instead of guessing.
 IF base->>'unchanged'='true' AND jsonb_typeof(p_overdue)='array' THEN
  FOR item IN SELECT value FROM jsonb_array_elements(p_overdue) LIMIT 100 LOOP
   module_name:=item->>'module';doc_no:=item->>'number';due:=item->>'due';
   IF module_name IS NULL OR doc_no IS NULL OR due IS NULL OR due !~ '^\d{4}-\d{2}-\d{2}$' OR due>=local_today OR NOT public.erp_admin_can_page(module_name,'view') THEN CONTINUE; END IF;
   IF EXISTS(SELECT 1 FROM public.erp_fr28_notifications n WHERE n.organization_id=v_org AND n.recipient=v_user AND n.event_key=md5(jsonb_build_array('overdue',module_name,doc_no,due)::text)) THEN CONTINUE; END IF;
   SELECT s.payload->doc_no INTO doc FROM public.erp_ui_state s WHERE s.organization_id=v_org AND s.storage_key='dfab-process-'||module_name;
   IF doc IS NULL OR public.erp_fr28_resolve_login(v_org,coalesce(doc->'assignment'->>'user',doc->'header'->>'Next Task Assigned to')) IS DISTINCT FROM v_user OR coalesce(doc->'assignment'->>'due',doc->'header'->>'Target Date') IS DISTINCT FROM due OR upper(coalesce(doc->>'status','')) IN ('REJECTED','CANCELLED','CANCELED','CLOSED','COMPLETED','PAID','SETTLED','VOID') THEN CONTINUE; END IF;
   INSERT INTO public.erp_fr28_notifications(organization_id,recipient,event_key,module,document_no,kind)
   VALUES(v_org,v_user,md5(jsonb_build_array('overdue',module_name,doc_no,due)::text),module_name,doc_no,'overdue') ON CONFLICT DO NOTHING;
  END LOOP;
 END IF;
 WITH visible AS MATERIALIZED (SELECT n.* FROM public.erp_fr28_notifications n WHERE n.organization_id=v_org AND n.recipient=v_user AND public.erp_admin_can_page(n.module,'view')
   AND NOT EXISTS(SELECT 1 FROM public.erp_test_record_flags f WHERE f.organization_id=v_org AND f.record_ref=n.document_no AND f.storage_key IN ('dfab-process-'||n.module,CASE WHEN n.module='Sales Invoice' THEN 'dfab-erp-sales-invoices-v2' ELSE 'dfab-erp-'||n.module END) AND (f.is_test OR f.archived))
   AND NOT EXISTS(SELECT 1 FROM public.erp_ui_state a CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.payload)='array' THEN a.payload ELSE '[]'::jsonb END) v WHERE a.organization_id=v_org AND a.storage_key='dfab-erp-archive-markers-v1' AND v->>'module'=n.module AND v->>'number'=n.document_no))
 SELECT (SELECT count(*) FROM visible WHERE read_at IS NULL),coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY (q.read_at IS NULL) DESC,q.created_at DESC) FROM (SELECT id,module,document_no,kind,created_at,read_at FROM visible ORDER BY (read_at IS NULL) DESC,created_at DESC LIMIT 100) q),'[]'::jsonb) INTO unread,result_rows;
 RETURN base||jsonb_build_object('notifications',result_rows,'unread_count',unread);
END $$;
REVOKE ALL ON FUNCTION public.erp_pending_task_snapshot_fr28(boolean,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.erp_pending_task_snapshot_fr28(boolean,text,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.erp_fr28_mark_notices_read(p_ids uuid[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE v_org uuid:=public.erp_current_org_id();v_user uuid:=auth.uid();affected integer;
BEGIN
 IF v_user IS NULL OR v_org IS NULL OR NOT EXISTS(SELECT 1 FROM public.erp_fr28_active_logins(v_org) a WHERE a.user_id=v_user) THEN RAISE EXCEPTION 'Verified ERP login required' USING ERRCODE='42501'; END IF;
 IF coalesce(cardinality(p_ids),0)>100 THEN RAISE EXCEPTION 'Too many notification identifiers'; END IF;
 UPDATE public.erp_fr28_notifications n SET read_at=coalesce(n.read_at,clock_timestamp()) WHERE n.organization_id=v_org AND n.recipient=v_user AND n.id=ANY(p_ids) AND n.read_at IS NULL AND public.erp_admin_can_page(n.module,'view');
 GET DIAGNOSTICS affected=ROW_COUNT;RETURN affected;
END $$;
REVOKE ALL ON FUNCTION public.erp_fr28_mark_notices_read(uuid[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.erp_fr28_mark_notices_read(uuid[]) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT to_regprocedure('public.erp_pending_task_snapshot_fr28(boolean,text,jsonb)') IS NOT NULL AS notification_reader_installed,
 to_regprocedure('public.erp_fr28_mark_notices_read(uuid[])') IS NOT NULL AS mark_read_installed,
 EXISTS(SELECT 1 FROM pg_trigger WHERE tgname='trg_erp_fr28_notification_events' AND NOT tgisinternal) AS event_trigger_installed,
 NOT has_table_privilege('anon','public.erp_fr28_notifications','SELECT') AND NOT has_table_privilege('authenticated','public.erp_fr28_notifications','SELECT') AS direct_table_reads_denied;
