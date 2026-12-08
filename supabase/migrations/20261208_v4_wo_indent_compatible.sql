-- DFAB OneERP v4 — Work Order release & Sales/Work Order -> Purchase Indent.
-- APPLY TO STAGING FIRST. Requires a matching installed commit function revision.
-- SQL edits are transactional; a failed guard rolls back BOTH the function patch and new edges.
-- Existing rows, document IDs, RLS, grants, QC rules for other modules remain untouched.
BEGIN;
DO $migration$
DECLARE
  target regprocedure;
  old_body text;
  new_body text;
  old_condition constant text := 'module=''Work Order'' or module=''Sales Orders'' and d->>''flow''=''labour'' or module in (''Delivery Challan'',''Job Work Return DC'')';
  new_condition constant text := 'module=''Sales Orders'' and d->>''flow''=''labour'' or module in (''Delivery Challan'',''Job Work Return DC'')';
BEGIN
  -- Newer deployments wrap this base function with invoice-validation logic.
  -- Patch the base instead of bypassing or replacing the public wrapper.
  target := to_regprocedure('public.erp_commit_process_base_v2(jsonb,jsonb,text)');
  IF target IS NULL THEN target := to_regprocedure('public.erp_commit_process(jsonb,jsonb,text)'); END IF;
  IF target IS NULL THEN RAISE EXCEPTION 'ERP commit function absent. No migration applied.'; END IF;
  old_body := pg_get_functiondef(target);
  IF position(old_condition in old_body)=0 THEN
    -- Safe re-run only if the precise release gate has already been changed.
    IF position(new_condition in old_body)=0 OR position('Passed QC lineage required before release' in old_body)=0 THEN
      RAISE EXCEPTION 'Installed ERP commit function revision differs. No migration applied. Run the read-only function diagnostic.';
    END IF;
  ELSE
    new_body := replace(old_body,old_condition,new_condition);
    IF new_body=old_body THEN RAISE EXCEPTION 'Work Order guard was not changed'; END IF;
    EXECUTE new_body;
  END IF;
  IF to_regclass('public.erp_process_edges') IS NULL THEN
    RAISE EXCEPTION 'ERP process edge table absent. No migration applied.';
  END IF;
  -- The two new paths are procurement-only additions; all existing paths are retained.
  INSERT INTO public.erp_process_edges(source,target)
  VALUES ('Sales Orders','Purchase Indents'),('Work Order','Purchase Indents')
  ON CONFLICT DO NOTHING;
END $migration$;
COMMIT;
