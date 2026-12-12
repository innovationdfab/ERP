-- Optional reference-knowledge synchronization for databases with FR51 installed.
-- Runtime FR55 does not depend on this migration. No business records are changed.
BEGIN;
UPDATE public.erp_assistant_knowledge_fr51
SET guidance = 'English speech recognition is activated only by clicking the robot. It greets Hello boss. Say Open chat to type, Close chat to hide it, or OK bye to stop the microphone and spoken replies. Click the robot again to stop. Automatic wake-up and microphone standby are disabled.',
    keywords = 'voice speech microphone chat start stop bye manual', updated_at = now()
WHERE key = 'voice';
COMMIT;
