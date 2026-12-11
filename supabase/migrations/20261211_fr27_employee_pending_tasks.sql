-- FR27: read-only, employee-specific pending inbox. Run after the existing
-- Admin Control and test-record isolation migrations. No business data is changed.
BEGIN;
CREATE OR REPLACE FUNCTION public.erp_pending_task_snapshot_fr27(p_include_directory boolean DEFAULT false, p_revision text DEFAULT NULL)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $body$
WITH session_scope AS MATERIALIZED (
 SELECT auth.uid() AS uid, public.erp_current_org_id() AS org
 WHERE auth.uid() IS NOT NULL AND public.erp_current_org_id() IS NOT NULL
   AND public.erp_has_permission('ERP.VIEW')
), organization_profiles AS MATERIALIZED (
 SELECT p.user_id,p.email,p.display_name,p.active
 FROM public.erp_profiles p JOIN session_scope s ON p.organization_id=s.org
), employees AS MATERIALIZED (
 SELECT p.user_id, p.email, p.display_name
 FROM organization_profiles p CROSS JOIN session_scope s
 WHERE p.active AND EXISTS (
   SELECT 1 FROM public.erp_user_roles ur JOIN public.erp_roles r ON r.id=ur.role_id AND r.active AND r.organization_id=s.org
   JOIN public.erp_role_permissions rp ON rp.role_id=r.id AND rp.permission_code='ERP.VIEW'
   WHERE ur.user_id=p.user_id
 )
), aliases AS (
 -- Legacy master IDs sometimes use the exact email username. Accept it only
 -- when it maps unambiguously to a single active ERP login in this organization.
 SELECT e.user_id, lower(btrim(a.value)) AS identifier
 FROM organization_profiles e CROSS JOIN LATERAL unnest(ARRAY[e.user_id::text,e.email,split_part(e.email,'@',1)]) a(value)
 WHERE nullif(btrim(a.value),'') IS NOT NULL
), mine AS (
 SELECT a.identifier FROM aliases a GROUP BY a.identifier
 HAVING count(DISTINCT a.user_id)=1 AND bool_or(a.user_id=(SELECT uid FROM session_scope))
   AND EXISTS (SELECT 1 FROM employees e WHERE e.user_id=(SELECT uid FROM session_scope))
), section_versions AS MATERIALIZED (
 -- Compare row versions before expanding JSON. Unchanged inbox polls do not
 -- deserialize the ERP document collections or return their data again.
 SELECT s.storage_key,s.xmin::text AS version,s.updated_at
 FROM public.erp_ui_state s JOIN session_scope u ON s.organization_id=u.org
 WHERE (s.storage_key LIKE 'dfab-process-%' OR s.storage_key='dfab-erp-archive-markers-v1')
   AND public.erp_admin_can_key(s.storage_key,'view')
), fingerprint AS (
 SELECT md5(jsonb_build_array((SELECT uid FROM session_scope),(SELECT org FROM session_scope),
   (SELECT jsonb_agg(jsonb_build_array(storage_key,version,updated_at) ORDER BY storage_key) FROM section_versions),
   (SELECT jsonb_agg(identifier ORDER BY identifier) FROM mine),
   (SELECT jsonb_agg(jsonb_build_array(f.storage_key,f.record_ref,f.is_test,f.archived) ORDER BY f.storage_key,f.record_ref)
     FROM public.erp_test_record_flags f JOIN session_scope u ON f.organization_id=u.org),
   (SELECT jsonb_agg(jsonb_build_array(a.xmin::text,a.updated_at) ORDER BY a.storage_key)
     FROM public.erp_ui_state a JOIN session_scope u ON a.organization_id=u.org WHERE a.storage_key='dfab-erp-archive-markers-v1')
 )::text) AS revision
), changed AS MATERIALIZED (
 SELECT revision FROM fingerprint WHERE p_revision IS DISTINCT FROM revision
), sections AS MATERIALIZED (
 SELECT s.storage_key,s.payload,substr(s.storage_key,length('dfab-process-')+1) AS page
 FROM changed CROSS JOIN session_scope u JOIN public.erp_ui_state s ON s.organization_id=u.org
 JOIN section_versions v ON v.storage_key=s.storage_key
 JOIN public.erp_admin_storage_map m ON m.storage_key=s.storage_key
 WHERE s.storage_key='dfab-process-'||m.page AND jsonb_typeof(s.payload)='object'
   AND public.erp_admin_can_page(m.page,'view')
), documents AS MATERIALIZED (
 SELECT s.page,s.storage_key,d.key AS number,d.value AS doc
 FROM sections s CROSS JOIN LATERAL jsonb_each(s.payload) d
 WHERE jsonb_typeof(d.value)='object' AND d.value->>'module'=s.page AND d.value->>'number'=d.key
   AND d.key <> '__ERP_PENDING_NUMBER__'
), visible AS MATERIALIZED (
 SELECT d.* FROM documents d
 WHERE coalesce(d.doc->>'is_test','false') <> 'true' AND coalesce(d.doc->>'archived','false') <> 'true'
   AND NOT EXISTS (SELECT 1 FROM public.erp_test_record_flags f JOIN session_scope u ON f.organization_id=u.org
       WHERE f.record_ref=d.number AND f.storage_key IN (d.storage_key,CASE WHEN d.page='Sales Invoice' THEN 'dfab-erp-sales-invoices-v2' ELSE 'dfab-erp-'||d.page END)
       AND (f.is_test OR f.archived))
   AND NOT EXISTS (SELECT 1 FROM public.erp_ui_state a JOIN session_scope u ON a.organization_id=u.org
       CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.payload)='array' THEN a.payload ELSE '[]'::jsonb END) v
       WHERE a.storage_key='dfab-erp-archive-markers-v1' AND v->>'module'=d.page AND v->>'number'=d.number)
   AND upper(coalesce(d.doc->>'party','')) NOT IN ('QA TEST CUSTOMER - DO NOT PROCESS','QA TEST VENDOR - DO NOT ORDER')
   AND upper(d.number) NOT IN ('SQ/26-27/00001','QT/26/0098','QT/26/0099','DC/26/0750','WK/26-27/00001')
), assigned AS MATERIALIZED (
 SELECT d.* FROM visible d
 WHERE lower(btrim(coalesce(d.doc->'assignment'->>'user',d.doc->'header'->>'Next Task Assigned to',''))) IN (SELECT identifier FROM mine)
   AND upper(btrim(coalesce(d.doc->>'status',''))) NOT IN ('REJECTED','CANCELLED','CANCELED','CLOSED','COMPLETED','PAID','SETTLED','VOID')
), task_rows AS (
 SELECT jsonb_build_object('module',d.page,'number',d.number,'status',d.doc->>'status','party',d.doc->>'party',
   'flow',d.doc->>'flow','productionIncluded',d.doc->'productionIncluded','assignment',jsonb_build_object(
     'user',coalesce(d.doc->'assignment'->>'user',d.doc->'header'->>'Next Task Assigned to'),
     'due',coalesce(d.doc->'assignment'->>'due',d.doc->'header'->>'Target Date'),
     'department',d.doc->'assignment'->>'department','instructions',d.doc->'assignment'->>'instructions'),
   'updatedAt',d.doc->>'updatedAt','total',d.doc->'total',
   'lines',coalesce((SELECT jsonb_agg(jsonb_build_object('id',l->>'id','quantity',l->>'quantity'))
      FROM jsonb_array_elements(CASE WHEN jsonb_typeof(d.doc->'lines')='array' THEN d.doc->'lines' ELSE '[]'::jsonb END) l),'[]'::jsonb),
   'children',coalesce((SELECT jsonb_agg(jsonb_build_object('module',c.page,'number',c.number,'status',c.doc->>'status',
      'assignedToUser',c.doc->'assignedTo'->>'user',
      'fetch',jsonb_build_object('indentMaterialMode',c.doc->'fetch'->'indentMaterialMode','indentSourceQuantities',c.doc->'fetch'->'indentSourceQuantities'),
      'lines',coalesce((SELECT jsonb_agg(jsonb_build_object('id',l->>'id','sourceLineId',l->>'sourceLineId','quantity',l->>'quantity'))
        FROM jsonb_array_elements(CASE WHEN jsonb_typeof(c.doc->'lines')='array' THEN c.doc->'lines' ELSE '[]'::jsonb END) l),'[]'::jsonb)))
      FROM visible c WHERE c.doc->'source'->>'module'=d.page AND c.doc->'source'->>'number'=d.number),'[]'::jsonb),
   'payments',coalesce((SELECT jsonb_agg(jsonb_build_object('id',p->>'id','amount',p->>'amount','tds',p->>'tds','ld',p->>'ld'))
      FROM public.erp_ui_state s JOIN session_scope u ON s.organization_id=u.org
      CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) p
      WHERE d.page IN ('Sales Invoice','Purchase','Service Invoice') AND s.storage_key IN ('dfab-process-payments-'||d.page,'dfab-process-payments')
      AND public.erp_admin_can_key(s.storage_key,'view') AND p->>'module'=d.page AND p->>'invoice'=d.number),'[]'::jsonb)
 ) AS task FROM assigned d
)
SELECT jsonb_build_object('user_id',(SELECT uid FROM session_scope),
 'revision',(SELECT revision FROM fingerprint),'unchanged',NOT EXISTS(SELECT 1 FROM changed),
 'tasks',CASE WHEN EXISTS(SELECT 1 FROM changed) THEN coalesce((SELECT jsonb_agg(task ORDER BY task->>'number',task->>'module') FROM task_rows),'[]'::jsonb) ELSE NULL END,
 'directory',CASE WHEN p_include_directory THEN coalesce((SELECT jsonb_agg(jsonb_build_object('id',e.user_id,'email',e.email,'label',e.display_name,
   'aliases',coalesce((SELECT jsonb_agg(DISTINCT a.identifier) FROM aliases a WHERE a.user_id=e.user_id
     AND (SELECT count(DISTINCT b.user_id) FROM aliases b WHERE b.identifier=a.identifier)=1),'[]'::jsonb))
   ORDER BY e.display_name,e.email) FROM employees e),'[]'::jsonb) ELSE NULL END);
$body$;
REVOKE ALL ON FUNCTION public.erp_pending_task_snapshot_fr27(boolean,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.erp_pending_task_snapshot_fr27(boolean,text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT to_regprocedure('public.erp_pending_task_snapshot_fr27(boolean,text)') IS NOT NULL AS pending_reader_installed,
 has_function_privilege('authenticated','public.erp_pending_task_snapshot_fr27(boolean,text)','EXECUTE') AS authenticated_execute,
 NOT has_function_privilege('anon','public.erp_pending_task_snapshot_fr27(boolean,text)','EXECUTE') AS anonymous_denied;
