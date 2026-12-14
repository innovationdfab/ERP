-- FR59: permanently retire the conversation-history feature, including old clients.
-- Existing stored conversation rows are deliberately retained. No business data,
-- assistant rate limits, authentication, permissions or knowledge lookup are changed.
BEGIN;
DO $$
DECLARE signature text;
BEGIN
  FOREACH signature IN ARRAY ARRAY[
    'public.erp_assistant_save(uuid,text)',
    'public.erp_assistant_history(timestamptz)',
    'public.erp_assistant_delete(uuid)',
    'public.erp_assistant_delete_all()'
  ] LOOP
    IF to_regprocedure(signature) IS NOT NULL THEN
      EXECUTE 'REVOKE ALL ON FUNCTION ' || signature || ' FROM PUBLIC, anon, authenticated';
    END IF;
  END LOOP;
  IF to_regclass('public.erp_assistant_knowledge_fr51') IS NOT NULL THEN
    UPDATE public.erp_assistant_knowledge_fr51
      SET guidance='The Assistant History page has been removed. Conversation context exists only in the current active assistant session, and no new assistant history is saved by FR59. Click the robot or say OK bye to end the session.',
          keywords='assistant conversation current session privacy', updated_at=now()
      WHERE key='history';
  END IF;
END $$;
NOTIFY pgrst, 'reload schema';
COMMIT;
