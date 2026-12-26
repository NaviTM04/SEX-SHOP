-- Seguir un pedido sin tener cuenta. Se puede ejecutar más de una vez.
-- Requiere public.hit_rate_limit (libro-reclamaciones.sql).

-- Pide dos datos: el código (o el número de operación de Mercado Pago) y el correo de la compra.
-- Solo devuelve el avance: nunca productos, montos, dirección ni teléfono.
CREATE OR REPLACE FUNCTION public.track_order(p_code TEXT, p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_code TEXT := pg_catalog.upper(pg_catalog.btrim(p_code));
  v_email TEXT := pg_catalog.lower(pg_catalog.btrim(p_email));
  v_headers JSONB := NULLIF(pg_catalog.current_setting('request.headers', true), '')::jsonb;
  v_ip TEXT := COALESCE(
    v_headers ->> 'cf-connecting-ip',
    NULLIF(pg_catalog.btrim(pg_catalog.split_part(v_headers ->> 'x-forwarded-for', ',', 1)), ''),
    'desconocida');
BEGIN
  IF COALESCE(v_code, '') = '' OR COALESCE(v_email, '') = ''
     OR pg_catalog.length(v_code) > 40 OR pg_catalog.length(v_email) > 160 THEN
    RETURN NULL;
  END IF;

  -- Impide adivinar códigos: por conexión y, con más margen, en total.
  IF NOT public.hit_rate_limit('track', v_ip, 15) OR NOT public.hit_rate_limit('track', 'total', 600) THEN
    RAISE SQLSTATE 'PT429' USING MESSAGE = 'Se alcanzó el límite temporal de consultas.';
  END IF;

  RETURN (
    SELECT pg_catalog.jsonb_build_object(
      'id', o.id, 'status', o.status, 'payment_status', o.payment_status, 'created_at', o.created_at)
    FROM public.orders o
    WHERE (o.id = v_code OR o.payment_reference = v_code)
      AND pg_catalog.lower(pg_catalog.btrim(o.customer ->> 'email')) = v_email
    LIMIT 1
  );
END;
$$;

REVOKE ALL ON FUNCTION public.track_order(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_order(TEXT, TEXT) TO anon, authenticated;

-- Pasa a la cuenta los pedidos que la misma persona hizo sin iniciar sesión.
-- Solo con Google, que demuestra que el correo es suyo, y nunca pedidos de otra cuenta.
CREATE OR REPLACE FUNCTION public.claim_my_orders()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_count INTEGER;
BEGIN
  IF v_user IS NULL THEN RETURN 0; END IF;

  UPDATE public.orders o
  SET user_id = v_user
  WHERE pg_catalog.lower(pg_catalog.btrim(o.customer ->> 'email')) IN (
      SELECT pg_catalog.lower(i.identity_data ->> 'email')
      FROM auth.identities i
      WHERE i.user_id = v_user AND i.provider = 'google'
        AND i.identity_data ->> 'email_verified' = 'true')
    AND (o.user_id IS NULL
      OR EXISTS (SELECT 1 FROM auth.users u WHERE u.id = o.user_id AND u.is_anonymous));

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_my_orders() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_my_orders() TO authenticated;
