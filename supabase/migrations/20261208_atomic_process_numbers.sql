-- DFAB OneERP: allocate document numbers INSIDE the transaction that persists
-- document registers, sidecars and workflow links. Additive, no legacy renumbering.
-- Prerequisites: DFAB_ERP_PRODUCTION.sql and ERP_PRODUCTION_PROCESS_CONTROLS.sql.
-- Apply in staging, verify current permissions and original SQL bundle, then production.
BEGIN;
CREATE OR REPLACE FUNCTION public.erp_commit_process_numbered(
  p_document_type text,
  p_prefix text,
  p_financial_year text,
  p_changes jsonb,
  p_expected jsonb,
  p_action text DEFAULT 'save'
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_org uuid := public.erp_current_org_id();
  v_number text;
  v_numbered_changes jsonb;
  v_key text;
BEGIN
  IF auth.uid() IS NULL OR v_org IS NULL THEN RAISE EXCEPTION 'Active ERP organization required'; END IF;
  IF NOT (public.erp_has_permission('ERP.CREATE') OR public.erp_has_permission('ERP.EDIT'))
    THEN RAISE EXCEPTION 'ERP.CREATE or ERP.EDIT permission required'; END IF;
  IF p_document_type IS NULL OR length(trim(p_document_type))=0 OR
     p_prefix !~ '^[A-Z]{2,8}$' OR p_financial_year !~ '^[0-9]{2}-[0-9]{2}$'
    THEN RAISE EXCEPTION 'Invalid document sequence parameters'; END IF;
  IF p_action NOT IN ('save','handoff') THEN RAISE EXCEPTION 'Invalid new document action'; END IF;
  IF jsonb_typeof(p_changes) <> 'object' OR jsonb_typeof(p_expected) <> 'object'
    THEN RAISE EXCEPTION 'Invalid document changes'; END IF;
  IF NOT (p_changes ? ('dfab-process-'||p_document_type))
    THEN RAISE EXCEPTION 'Document sidecar section is missing'; END IF;
  -- Number and write share this transaction. Failed/retried writes ROLLBACK sequence increments.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_org::text,0));
  v_number := public.erp_next_document_no(p_document_type,p_prefix,p_financial_year);
  IF length(v_number)>70 THEN RAISE EXCEPTION 'Invalid generated document number'; END IF;
  IF EXISTS (SELECT 1 FROM public.erp_ui_state WHERE organization_id=v_org AND storage_key='dfab-process-'||p_document_type AND payload ? v_number) THEN
    RAISE EXCEPTION 'Legacy document number collision. Reconcile the sequence before creating new records';
  END IF;
  IF NOT (p_changes::text LIKE '%__ERP_PENDING_NUMBER__%') THEN
    RAISE EXCEPTION 'Missing pending document number marker';
  END IF;
  v_numbered_changes := replace(p_changes::text,'__ERP_PENDING_NUMBER__',v_number)::jsonb;
  PERFORM public.erp_commit_process(v_numbered_changes,p_expected,p_action);
  RETURN v_number;
END;
$$;
REVOKE ALL ON FUNCTION public.erp_commit_process_numbered(text,text,text,jsonb,jsonb,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.erp_commit_process_numbered(text,text,text,jsonb,jsonb,text) TO authenticated;
COMMIT;
