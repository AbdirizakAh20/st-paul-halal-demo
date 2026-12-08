CREATE TABLE public.chat_sessions (session_id uuid PRIMARY KEY, message_count integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.chat_sessions TO service_role;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.increment_chat_session(_session_id uuid, _limit integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c integer;
BEGIN
  INSERT INTO chat_sessions(session_id, message_count) VALUES (_session_id, 1)
  ON CONFLICT (session_id) DO UPDATE SET message_count = chat_sessions.message_count + 1, updated_at = now()
  WHERE chat_sessions.message_count < _limit
  RETURNING message_count INTO c;
  RETURN c; -- null when limit reached
END $$;
REVOKE EXECUTE ON FUNCTION public.increment_chat_session(uuid, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_chat_session(uuid, integer) TO service_role;