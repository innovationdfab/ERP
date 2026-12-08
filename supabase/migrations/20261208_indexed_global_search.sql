-- Search is scoped to the authenticated organization and module visibility.
-- Existing ERP UI state remains authoritative; this is an additive index + RPC.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS erp_ui_state_payload_search_trgm_idx
 ON public.erp_ui_state USING gin ((payload::text) gin_trgm_ops);
CREATE OR REPLACE FUNCTION public.erp_search_records(p_query text, p_limit integer DEFAULT 50)
RETURNS TABLE(record_type text,page text,reference text,title text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH q AS (
   SELECT lower(trim(p_query)) AS term,least(greatest(coalesce(p_limit,50),1),100) AS size
 ), eligible AS (
   SELECT storage_key,payload
   FROM public.erp_ui_state s CROSS JOIN q
   WHERE s.organization_id=public.erp_current_org_id() AND auth.uid() IS NOT NULL
   AND length(q.term) BETWEEN 2 AND 100
   AND lower(s.payload::text) LIKE '%'||replace(replace(replace(q.term,'#','##'),'%','#%'),'_','#_')||'%' ESCAPE '#'
 ), documents AS (
   SELECT 'Documents'::text AS record_type,substr(s.storage_key,length('dfab-process-')+1)::text AS page,
    d.key::text AS reference,
    (d.key||' · '||coalesce(d.value->>'party',''))::text AS title
   FROM eligible s CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(s.payload)='object' THEN s.payload ELSE '{}'::jsonb END) d
   WHERE s.storage_key LIKE 'dfab-process-%'
     AND lower(d.value::text) LIKE '%'||(SELECT term FROM q)||'%'
     AND public.erp_admin_can_page(substr(s.storage_key,length('dfab-process-')+1),'view')
 ), masters AS (
   SELECT CASE s.storage_key WHEN 'dfab-erp-products-v3' THEN 'Products' ELSE 'Parties' END::text AS record_type,
    CASE s.storage_key WHEN 'dfab-erp-products-v3' THEN 'Products' WHEN 'dfab-erp-customers-v2' THEN 'Customers'
      WHEN 'dfab-erp-prospects-v2' THEN 'Prospects' ELSE 'Vendors' END::text AS page,
    (r.value->>0)::text AS reference,
    ((r.value->>0)||' · '||coalesce(r.value->>1,''))::text AS title
   FROM eligible s CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
   WHERE s.storage_key IN ('dfab-erp-products-v3','dfab-erp-customers-v2','dfab-erp-vendors-v2','dfab-erp-prospects-v2')
     AND lower(r.value::text) LIKE '%'||(SELECT term FROM q)||'%'
 ), all_hits AS (SELECT * FROM documents UNION ALL SELECT * FROM masters)
 SELECT a.record_type,a.page,a.reference,a.title FROM all_hits a
 WHERE public.erp_admin_can_page(a.page,'view')
 ORDER BY a.record_type,a.reference LIMIT (SELECT size FROM q)
$$;
REVOKE ALL ON FUNCTION public.erp_search_records(text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.erp_search_records(text,integer) TO authenticated;
COMMIT;
