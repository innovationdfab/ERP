-- FR22: narrowly scoped, function-level REST timeout for Challan/Invoice transactions.
-- Staging first. Does not replace any installed ERP commit, invoice, stock or permission function.
-- Supabase documents a 60-second maximum configurable hosted Client API timeout.
-- https://supabase.com/docs/guides/database/postgres/timeouts
BEGIN;
DO $$ BEGIN
 IF to_regprocedure('public.erp_commit_process(jsonb,jsonb,text)') IS NULL OR
    to_regprocedure('public.erp_commit_process_numbered(text,text,text,jsonb,jsonb,text)') IS NULL THEN
  RAISE EXCEPTION 'Required existing atomic ERP commit functions not found. No migration applied.';
 END IF;
END $$;
CREATE OR REPLACE FUNCTION public.erp_commit_dispatch_fr22(p_changes jsonb,p_expected jsonb,p_action text DEFAULT 'save')
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_catalog SET statement_timeout='55s'
AS $$
BEGIN
 IF p_action IS NULL OR p_action NOT IN ('save','approve','handoff') OR
    jsonb_typeof(p_changes) IS DISTINCT FROM 'object' OR jsonb_typeof(p_expected) IS DISTINCT FROM 'object' OR
    NOT ((p_changes ? 'dfab-process-Delivery Challan' AND (p_changes->'dfab-process-Delivery Challan') IS DISTINCT FROM (p_expected->'dfab-process-Delivery Challan')) OR
         (p_changes ? 'dfab-process-Sales Invoice' AND (p_changes->'dfab-process-Sales Invoice') IS DISTINCT FROM (p_expected->'dfab-process-Sales Invoice'))) THEN
   RAISE EXCEPTION 'Only a Challan or Sales Invoice save/approval may use this dispatch endpoint.' USING ERRCODE='22023';
 END IF;
 -- Invoker retains the same authenticated identity and the original RPC still
 -- performs every permission, CAS, QC, stock, numbering and validation check.
 PERFORM public.erp_commit_process(p_changes,p_expected,p_action);
END; $$;
CREATE OR REPLACE FUNCTION public.erp_commit_dispatch_numbered_fr22(p_document_type text,p_prefix text,p_financial_year text,p_changes jsonb,p_expected jsonb,p_action text DEFAULT 'save')
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_catalog SET statement_timeout='55s'
AS $$
BEGIN
 IF p_document_type IS NULL OR p_document_type NOT IN ('Delivery Challan','Sales Invoice') OR
    p_action IS NULL OR p_action NOT IN ('save','handoff') THEN
   RAISE EXCEPTION 'Only a numbered Challan or Sales Invoice may use this dispatch endpoint.' USING ERRCODE='22023';
 END IF;
 RETURN public.erp_commit_process_numbered(p_document_type,p_prefix,p_financial_year,p_changes,p_expected,p_action);
END; $$;
REVOKE ALL ON FUNCTION public.erp_commit_dispatch_fr22(jsonb,jsonb,text) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.erp_commit_dispatch_numbered_fr22(text,text,text,jsonb,jsonb,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.erp_commit_dispatch_fr22(jsonb,jsonb,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.erp_commit_dispatch_numbered_fr22(text,text,text,jsonb,jsonb,text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT p.oid::regprocedure AS routine,p.proconfig AS settings,NOT p.prosecdef AS security_invoker
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname IN ('erp_commit_dispatch_fr22','erp_commit_dispatch_numbered_fr22')
ORDER BY p.proname;
-- Both routines should show statement_timeout=55s and security_invoker=true.
-- This does not measure execution time or guarantee that an upstream gateway won't time out.
