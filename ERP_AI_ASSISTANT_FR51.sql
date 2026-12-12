-- FR51: separate, static assistant reference knowledge; no business data or roles changed.
BEGIN;
CREATE TABLE IF NOT EXISTS public.erp_assistant_knowledge_fr51 (
  key text PRIMARY KEY,
  topic text NOT NULL,
  guidance text NOT NULL,
  keywords text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(topic) BETWEEN 1 AND 200),
  CHECK (length(guidance) BETWEEN 1 AND 4000)
);
ALTER TABLE public.erp_assistant_knowledge_fr51 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.erp_assistant_knowledge_fr51 FROM public, anon, authenticated;
INSERT INTO public.erp_assistant_knowledge_fr51(key,topic,guidance,keywords) VALUES
('navigation','ERP navigation','Use the accessible route and menu definitions supplied with each session. Match a unique page name or alias. Never infer permission from this knowledge index.','open page menu module section tab find location spelling'),
('manufacturing','Manufacturing and Supply','The configured manufacturing workflow begins with enquiry and sales order processing, includes procurement and production when required, and concludes with dispatch, invoice and payment. Use the current permitted workflow stages from the ERP metadata for exact steps.','manufacturing production procurement sales workflow sop'),
('labour','Labour Job Work','The configured labour flow begins with job work inward and quality inspection; the current ERP workflow metadata is the authority for subsequent stages.','labour labor jobwork job work inward production workflow sop'),
('fetch','Fetch source documents','Open an editable transaction and use its existing Fetch workflow. Eligible sources and available quantities depend on the current document, source status and reservations. Review selected source lines and any replacement confirmation before saving.','fetch source items quantity reservation link grn challan'),
('entry','Create or edit records','Use the existing authorized form and its available fields. Preserve identifiers, quantities, dates and amounts supplied by the employee. Review the draft, complete required fields, and use the normal Save workflow.','create edit type fill enter select save draft fields'),
('approval','Approval workflow','Approval depends on the current record status, employee permissions and existing validation. Review the current document and confirm its approval in the normal UI. Do not bulk approve or bypass confirmation.','approve approval release validation status'),
('reports','Reports','Built-in reports are listed in the report catalog. Open a report with its Open Report icon, set the configured filters, and Generate Report. Export and print depend on report permissions and available controls.','report reports catalog print export filter generate csv'),
('tasks','Pending tasks and notifications','Use the existing header controls for Notifications and My Pending Tasks. Read only the signed-in employee’s accessible items and open a uniquely identified visible task.','pending task tasks inbox notifications bell'),
('rows','Record selection','Use visible row numbers or an exact company name or document reference. If multiple records match, ask for a unique identifier. Do not guess a record or alter an unrelated record.','row company customer vendor record select search'),
('history','Assistant history','Conversation history is stored under the current employee and organization. Existing history permissions and deletion functions remain unchanged.','assistant conversation chat history'),
('voice','Voice assistant','English speech recognition uses the browser service. The microphone is activated by the robot or permission-aware standby. Say Hey DFAB in standby, Open chat to type, Close chat to hide it, or Stop listening to turn it off.','voice speech wake hey dfab microphone chat'),
('public_search','Public web search','Use the explicit Search Google or Search the web command for public information. The user reviews the query before it is sent. Do not send private ERP records or confidential customer details.','google internet public web search')
ON CONFLICT(key) DO NOTHING;
CREATE OR REPLACE FUNCTION public.erp_assistant_knowledge_lookup(p_query text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE q tsquery; result jsonb;
BEGIN
 IF auth.uid() IS NULL OR public.erp_current_org_id() IS NULL OR NOT coalesce(public.erp_has_permission('ERP.VIEW'),false) THEN
   RAISE EXCEPTION 'Permission denied';
 END IF;
 IF p_query IS NULL OR length(p_query)>2000 OR length(trim(p_query))=0 THEN RETURN '[]'::jsonb; END IF;
 -- OR terms give useful matches for natural-language queries; all results are static guidance.
 SELECT string_agg(quote_literal(word),' | ')::tsquery INTO q
 FROM (SELECT DISTINCT word FROM unnest(regexp_split_to_array(lower(p_query),'[^a-z0-9]+')) word
 WHERE length(word)>=3 AND word NOT IN ('the','and','for','what','how','can','you','this','that','with','please','are','does','from','have','where') LIMIT 24) terms;
 IF q IS NULL THEN RETURN '[]'::jsonb; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('topic',topic,'guidance',guidance)),'[]'::jsonb) INTO result FROM (
 SELECT topic,guidance FROM public.erp_assistant_knowledge_fr51
 WHERE to_tsvector('simple',topic||' '||keywords||' '||guidance) @@ q
 ORDER BY ts_rank(to_tsvector('simple',topic||' '||keywords||' '||guidance),q) DESC,key LIMIT 5) matched;
 RETURN result;
END;$$;
REVOKE ALL ON FUNCTION public.erp_assistant_knowledge_lookup(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.erp_assistant_knowledge_lookup(text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
