-- Optional FR25 optimization. Apply in staging first; no existing data,
-- permissions, original functions or transaction locks are changed.
BEGIN;
DO $guard$
DECLARE
  original record;
  expected text := $body$
  select s.storage_key,s.payload from public.erp_ui_state s
  where s.organization_id=public.erp_current_org_id()
    and public.erp_has_permission('ERP.VIEW')
    and public.erp_admin_can_key(s.storage_key,'view')
  order by s.storage_key;
$body$;
BEGIN
  SELECT p.prosrc,p.proowner,p.prosecdef,p.provolatile,p.proretset INTO original
    FROM pg_catalog.pg_proc p WHERE p.oid=pg_catalog.to_regprocedure('public.erp_get_ui_state()');
  IF NOT FOUND THEN RAISE EXCEPTION 'FR25: existing ERP state reader is missing; stop and review.'; END IF;
  -- Compare the body, including permission predicates, rather than trusting a name.
  IF regexp_replace(original.prosrc,'[[:space:]]','','g') <> regexp_replace(expected,'[[:space:]]','','g')
     OR NOT original.prosecdef OR original.provolatile <> 's' OR NOT original.proretset
     OR original.proowner <> (SELECT oid FROM pg_catalog.pg_roles WHERE rolname=current_user) THEN
    RAISE EXCEPTION 'FR25: live ERP state reader differs from the reviewed version or owner. No changes applied; export its definition for review.';
  END IF;
END
$guard$;
CREATE OR REPLACE FUNCTION public.erp_get_ui_state_sections_fr25(p_storage_keys text[])
RETURNS TABLE(storage_key text,payload jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $body$
  SELECT s.storage_key,s.payload FROM public.erp_ui_state s
  WHERE s.organization_id=public.erp_current_org_id()
    AND cardinality(p_storage_keys) BETWEEN 1 AND 500
    AND s.storage_key=ANY(p_storage_keys)
    AND public.erp_has_permission('ERP.VIEW')
    AND public.erp_admin_can_key(s.storage_key,'view')
  ORDER BY s.storage_key;
$body$;
REVOKE ALL ON FUNCTION public.erp_get_ui_state_sections_fr25(text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.erp_get_ui_state_sections_fr25(text[]) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT to_regprocedure('public.erp_get_ui_state_sections_fr25(text[])') IS NOT NULL AS scoped_reader_installed,
  has_function_privilege('authenticated','public.erp_get_ui_state_sections_fr25(text[])','EXECUTE') AS authenticated_execute,
  NOT has_function_privilege('anon','public.erp_get_ui_state_sections_fr25(text[])','EXECUTE') AS anonymous_denied;
