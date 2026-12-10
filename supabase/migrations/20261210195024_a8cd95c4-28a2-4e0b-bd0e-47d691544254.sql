ALTER TABLE public.chat_sessions ADD COLUMN history jsonb NOT NULL DEFAULT '[]'::jsonb;
REVOKE ALL ON public.chat_sessions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.leads FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.chat_sessions TO service_role;
GRANT ALL ON public.leads TO service_role;