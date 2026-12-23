-- Libro de Reclamaciones virtual.
-- Ejecuta antes supabase-schema.sql: de ahí sale hit_rate_limit.
-- Ejecuta este archivo una vez en Supabase > SQL Editor. Se puede repetir sin perder datos.

CREATE TABLE IF NOT EXISTS public.claims (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_key UUID NOT NULL UNIQUE,
  claim_year INTEGER NOT NULL,
  claim_number INTEGER NOT NULL,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('reclamo', 'queja')),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 160),
  document_type TEXT NOT NULL CHECK (document_type IN ('DNI', 'CE', 'Pasaporte', 'RUC')),
  document_number TEXT NOT NULL CHECK (char_length(document_number) BETWEEN 6 AND 20),
  address TEXT NOT NULL CHECK (char_length(address) BETWEEN 4 AND 300),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
  email TEXT NOT NULL CHECK (char_length(email) <= 160 AND email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  guardian JSONB CHECK (guardian IS NULL OR char_length(guardian::text) <= 1000),
  good_type TEXT NOT NULL CHECK (good_type IN ('producto', 'servicio')),
  good_description TEXT NOT NULL CHECK (char_length(good_description) BETWEEN 2 AND 500),
  amount NUMERIC(10, 2) CHECK (amount >= 0),
  detail TEXT NOT NULL CHECK (char_length(detail) BETWEEN 5 AND 4000),
  request TEXT NOT NULL CHECK (char_length(request) BETWEEN 2 AND 2000),
  provider_response TEXT CHECK (char_length(provider_response) <= 4000),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (claim_year, claim_number)
);

-- 'NaN' supera la condición >= 0, así que se descarta aparte.
ALTER TABLE public.claims DROP CONSTRAINT IF EXISTS claims_amount_is_number;
ALTER TABLE public.claims ADD CONSTRAINT claims_amount_is_number CHECK (amount <> 'NaN'::numeric);

ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- Solo el administrador lee las hojas, y solo puede escribir la respuesta.
-- Nadie puede borrarlas desde la tienda: la norma pide conservarlas dos años.
REVOKE ALL ON public.claims FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.claims TO authenticated;
GRANT UPDATE (provider_response, responded_at) ON public.claims TO authenticated;

DROP POLICY IF EXISTS "Solo admin puede leer reclamaciones" ON public.claims;
CREATE POLICY "Solo admin puede leer reclamaciones"
  ON public.claims FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Solo admin puede responder reclamaciones" ON public.claims;
CREATE POLICY "Solo admin puede responder reclamaciones"
  ON public.claims FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Registra una hoja con numeración correlativa por año (sin saltos ni repetidos).
CREATE OR REPLACE FUNCTION public.register_claim(p_claim JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_key UUID := (p_claim ->> 'request_key')::uuid;
  v_year INTEGER := EXTRACT(YEAR FROM NOW() AT TIME ZONE 'America/Lima')::integer;
  v_number INTEGER;
  v_row public.claims%ROWTYPE;
  v_headers JSONB := NULLIF(pg_catalog.current_setting('request.headers', true), '')::jsonb;
  v_ip TEXT := COALESCE(
    v_headers ->> 'cf-connecting-ip',
    NULLIF(pg_catalog.btrim(pg_catalog.split_part(v_headers ->> 'x-forwarded-for', ',', 1)), ''),
    'desconocida');
  v_guardian JSONB := p_claim -> 'guardian';
BEGIN
  -- Frena los envíos automáticos: por conexión y, con más margen, en total.
  IF NOT EXISTS (SELECT 1 FROM public.claims WHERE request_key = v_key) THEN
    IF NOT public.hit_rate_limit('claim', v_ip, 5) OR NOT public.hit_rate_limit('claim', 'total', 200) THEN
      RAISE SQLSTATE 'PT429' USING MESSAGE = 'Se alcanzó el límite temporal de reclamos.';
    END IF;
  END IF;

  -- Del representante solo se guardan estos cuatro textos.
  IF pg_catalog.jsonb_typeof(v_guardian) = 'object' THEN
    v_guardian := pg_catalog.jsonb_build_object(
      'name', pg_catalog."left"(v_guardian ->> 'name', 160),
      'address', pg_catalog."left"(v_guardian ->> 'address', 300),
      'phone', pg_catalog."left"(v_guardian ->> 'phone', 30),
      'email', pg_catalog."left"(v_guardian ->> 'email', 160));
  ELSE
    v_guardian := NULL;
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(32495);

  -- Si el envío se repite por un corte de conexión, se devuelve la misma hoja.
  SELECT * INTO v_row FROM public.claims WHERE request_key = v_key;

  IF NOT FOUND THEN
    SELECT COALESCE(MAX(claim_number), 0) + 1 INTO v_number
    FROM public.claims WHERE claim_year = v_year;

    INSERT INTO public.claims (
      request_key, claim_year, claim_number, code, type, name, document_type, document_number,
      address, phone, email, guardian, good_type, good_description, amount, detail, request
    ) VALUES (
      v_key, v_year, v_number,
      'LR-' || v_year || '-' || pg_catalog.lpad(v_number::text, GREATEST(5, pg_catalog.length(v_number::text)), '0'),
      p_claim ->> 'type', pg_catalog.btrim(p_claim ->> 'name'), p_claim ->> 'document_type',
      pg_catalog.btrim(p_claim ->> 'document_number'), pg_catalog.btrim(p_claim ->> 'address'),
      pg_catalog.btrim(p_claim ->> 'phone'), pg_catalog.lower(pg_catalog.btrim(p_claim ->> 'email')),
      v_guardian, p_claim ->> 'good_type',
      pg_catalog.btrim(p_claim ->> 'good_description'), (p_claim ->> 'amount')::numeric,
      pg_catalog.btrim(p_claim ->> 'detail'), pg_catalog.btrim(p_claim ->> 'request')
    ) RETURNING * INTO v_row;
  END IF;

  RETURN pg_catalog.jsonb_build_object('code', v_row.code, 'created_at', v_row.created_at);
END;
$$;

REVOKE ALL ON FUNCTION public.register_claim(JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_claim(JSONB) TO anon, authenticated;
