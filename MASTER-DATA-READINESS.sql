-- READ ONLY: run in Supabase SQL Editor and export the result as CSV.
-- No insert, update, delete, approval, schema or RLS changes.
-- The result identifies the actual master data that must be supplied by engineering/tax owners.
WITH state AS (
  SELECT organization_id,storage_key,payload FROM public.erp_ui_state
  WHERE storage_key IN ('dfab-erp-products-v3','dfab-erp-products-details-v1',
    'dfab-erp-route-card-v2','dfab-erp-route-details-v1',
    'dfab-erp-production-bom-v2','dfab-erp-bom-details-v1')
), products AS (
 SELECT s.organization_id,r.value AS row_data,coalesce(d.payload->(r.value->>0),'{}'::jsonb) AS detail
 FROM state s
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
 LEFT JOIN state d ON d.organization_id=s.organization_id AND d.storage_key='dfab-erp-products-details-v1'
 WHERE s.storage_key='dfab-erp-products-v3'
), hsn AS (
 SELECT *,coalesce(nullif(nullif(btrim(detail->'form'->>'hsn'),''),'-'),
   nullif(nullif(btrim(detail->>'hsn'),''),'-'),
   nullif(nullif(btrim(detail->'form'->>'hsnCode'),''),'-'),
   nullif(nullif(btrim(detail->>'hsnCode'),''),'-'),
   nullif(nullif(btrim(detail->'form'->>'HSN Code'),''),'-'),
   nullif(nullif(btrim(detail->>'HSN Code'),''),'-')) AS saved_hsn
 FROM products
), masters AS (
 SELECT s.organization_id,s.storage_key,r.value AS row_data,coalesce(d.payload->(r.value->>0),'{}'::jsonb) AS detail
 FROM state s
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
 LEFT JOIN state d ON d.organization_id=s.organization_id AND d.storage_key=CASE s.storage_key
    WHEN 'dfab-erp-route-card-v2' THEN 'dfab-erp-route-details-v1' ELSE 'dfab-erp-bom-details-v1' END
 WHERE s.storage_key IN ('dfab-erp-route-card-v2','dfab-erp-production-bom-v2')
)
SELECT 'Missing product HSN' AS category,organization_id,row_data->>0 AS reference,
       row_data->>1 AS description,row_data->>6 AS status,
       jsonb_build_object('product_type',row_data->>2,'group',row_data->>3,'uom',row_data->>4,'saved_hsn',saved_hsn) AS saved_details
FROM hsn WHERE saved_hsn IS NULL
UNION ALL
SELECT CASE storage_key WHEN 'dfab-erp-route-card-v2' THEN 'Route card' ELSE 'Production BOM' END,
       organization_id,row_data->>0,row_data->>1,row_data->>5,
       jsonb_build_object('register_row',row_data,'form',detail->'form','lines',detail->'lines',
         'line_count',CASE WHEN jsonb_typeof(detail->'lines')='array' THEN jsonb_array_length(detail->'lines') ELSE 0 END)
FROM masters
WHERE (storage_key='dfab-erp-route-card-v2' AND row_data->>0='RC/26/0413')
   OR (storage_key='dfab-erp-production-bom-v2' AND (row_data->>0='BOM/26/0013' OR upper(btrim(row_data->>1)) IN ('TURBINE CASING','PRD-00081') OR upper(btrim(detail->'form'->>'product')) IN ('TURBINE CASING','PRD-00081')))
ORDER BY category,organization_id,reference;
