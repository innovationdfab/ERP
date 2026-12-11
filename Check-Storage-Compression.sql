-- Optional read-only storage compression audit (PostgreSQL 14+).
-- Does not rewrite any data, change schema, or reveal customer data.
SELECT current_setting('default_toast_compression') AS default_compression;
SELECT c.relname AS table_name, a.attname AS column_name,
 CASE a.attstorage WHEN 'x' THEN 'EXTENDED (compression allowed)' WHEN 'm' THEN 'MAIN (compression allowed)' WHEN 'e' THEN 'EXTERNAL (no compression)' ELSE 'PLAIN' END AS storage_mode,
 CASE a.attcompression WHEN 'p' THEN 'pglz' WHEN 'l' THEN 'lz4' ELSE 'database default' END AS compression_method
FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('erp_ui_state','erp_ui_records') AND a.attname='payload' AND NOT a.attisdropped;
