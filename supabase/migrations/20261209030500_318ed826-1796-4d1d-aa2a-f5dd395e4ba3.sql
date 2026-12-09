CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 80),
  phone text NOT NULL CHECK (phone ~ '^\d{10}$'),
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  source text NOT NULL CHECK (source IN ('main form', 'chat')),
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX leads_phone_created_at_idx ON public.leads (phone, created_at);
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_leads_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER leads_set_updated_at BEFORE UPDATE ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.set_leads_updated_at();
REVOKE EXECUTE ON FUNCTION public.set_leads_updated_at() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.insert_lead_limited(
  _full_name text, _phone text, _appointment_date date, _appointment_time time,
  _note text, _source text, _daily_limit integer
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'America/Chicago') AT TIME ZONE 'America/Chicago';
  new_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('leads:' || _phone));
  IF (SELECT count(*) FROM leads WHERE phone = _phone AND created_at >= day_start) >= _daily_limit THEN
    RETURN NULL;
  END IF;
  INSERT INTO leads (full_name, phone, appointment_date, appointment_time, note, source)
  VALUES (_full_name, _phone, _appointment_date, _appointment_time, _note, _source)
  RETURNING id INTO new_id;
  RETURN new_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.insert_lead_limited(text, text, date, time, text, text, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.insert_lead_limited(text, text, date, time, text, text, integer) TO service_role;