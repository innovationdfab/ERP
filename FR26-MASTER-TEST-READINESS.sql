-- FR26: read-only live master and purchase-test readiness audit.
-- No INSERT, UPDATE, DELETE, approvals, new PO, or restore operations.
-- Export results as CSV. Organization IDs keep all joins within each organization.
WITH state AS (
 SELECT organization_id,storage_key,payload FROM public.erp_ui_state
 WHERE storage_key IN ('dfab-erp-vendors-v2','dfab-erp-products-v3','dfab-erp-products-details-v1','dfab-erp-route-card-v2','dfab-erp-route-details-v1','dfab-erp-hsn-master')
), vendors AS (
 SELECT s.organization_id,r.value AS vendor FROM state s
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
 WHERE s.storage_key='dfab-erp-vendors-v2' AND jsonb_typeof(r.value)='array'
), product_rows AS (
 SELECT s.organization_id,r.value AS product,coalesce(d.payload->(r.value->>0),'{}'::jsonb) AS detail
 FROM state s
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
 LEFT JOIN state d ON d.organization_id=s.organization_id AND d.storage_key='dfab-erp-products-details-v1'
 WHERE s.storage_key='dfab-erp-products-v3' AND jsonb_typeof(r.value)='array'
), products AS (
 SELECT *,coalesce(nullif(nullif(btrim(detail->'form'->>'hsn'),''),'-'),nullif(nullif(btrim(detail->>'hsn'),''),'-'),nullif(nullif(btrim(detail->'form'->>'hsnCode'),''),'-'),nullif(nullif(btrim(detail->>'hsnCode'),''),'-'),nullif(nullif(btrim(detail->'form'->>'HSN Code'),''),'-'),nullif(nullif(btrim(detail->>'HSN Code'),''),'-')) AS hsn
 FROM product_rows
), routes AS (
 SELECT s.organization_id,r.value AS route,coalesce(d.payload->(r.value->>0),'{}'::jsonb) AS detail
 FROM state s
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.payload)='array' THEN s.payload ELSE '[]'::jsonb END) r
 LEFT JOIN state d ON d.organization_id=s.organization_id AND d.storage_key='dfab-erp-route-details-v1'
 WHERE s.storage_key='dfab-erp-route-card-v2' AND r.value->>0='RC/26/0413'
)
SELECT 'Active vendor (review before PO)' AS category,organization_id,vendor->>0 AS reference,vendor->>1 AS description,jsonb_build_object('city',vendor->>2,'state',vendor->>3,'status',vendor->>8) AS details
FROM vendors WHERE upper(btrim(vendor->>8))='ACTIVE'
UNION ALL
SELECT CASE WHEN hsn IS NULL THEN 'Missing HSN' ELSE 'Saved HSN (review before PO)' END,organization_id,product->>0,product->>1,jsonb_build_object('hsn',hsn,'type',product->>2,'group',product->>3,'uom',product->>4,'status',product->>6)
FROM products
UNION ALL
SELECT 'Route RC/26/0413 (actual times require engineering confirmation)',organization_id,route->>0,route->>1,jsonb_build_object('revision',route->>3,'status',route->>5,'form',detail->'form','lines',detail->'lines')
FROM routes
ORDER BY category,organization_id,reference;
