-- Descuenta el stock cuando Mercado Pago confirma un pago.
-- Ejecutar antes de desplegar mercadopago-webhook. Se puede repetir sin volver a descontar.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS stock_deducted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS stock_issue TEXT;

-- Cambia el estado de pago y descuenta el stock en una sola operación: o se hace todo o nada.
CREATE OR REPLACE FUNCTION public.apply_payment(p_order_id TEXT, p_status TEXT, p_reference TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item RECORD;
  v_stock INTEGER;
  v_missing TEXT[] := '{}';
BEGIN
  -- El bloqueo evita que dos avisos del mismo pago descuenten dos veces.
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;

  -- Un reembolso es definitivo, y un intento rechazado o pendiente que llegue
  -- tarde no le quita el "pagado" a un pedido ya cobrado.
  IF v_order.payment_status = 'refunded' AND p_status <> 'refunded' THEN RETURN 'ignored'; END IF;
  IF v_order.payment_status = 'paid' AND p_status NOT IN ('paid', 'refunded') THEN RETURN 'ignored'; END IF;

  -- Con dos cobros del mismo pedido manda el primero: devolver el segundo no lo anula.
  IF v_order.payment_status = 'paid' AND v_order.payment_reference IS DISTINCT FROM p_reference THEN
    RETURN CASE WHEN p_status = 'paid' THEN 'duplicate' ELSE 'ignored' END;
  END IF;

  IF p_status = 'paid' AND v_order.payment_status <> 'paid' AND v_order.stock_deducted_at IS NULL THEN
    FOR v_item IN
      SELECT (item ->> 'id')::bigint AS product_id,
             SUM((item ->> 'quantity')::integer)::integer AS quantity,
             MAX(item ->> 'name') AS name
      FROM pg_catalog.jsonb_array_elements(v_order.items) AS item
      GROUP BY 1
      ORDER BY 1
    LOOP
      SELECT COALESCE(stock, 0) INTO v_stock
      FROM public.products WHERE id = v_item.product_id FOR UPDATE;

      IF NOT FOUND OR v_stock < v_item.quantity THEN
        v_missing := v_missing || pg_catalog.format('%s (faltan %s)', v_item.name, v_item.quantity - COALESCE(v_stock, 0));
      END IF;

      UPDATE public.products
      SET stock = GREATEST(COALESCE(stock, 0) - v_item.quantity, 0)
      WHERE id = v_item.product_id;
    END LOOP;

    UPDATE public.orders
    SET stock_deducted_at = pg_catalog.now(),
        stock_issue = NULLIF(pg_catalog.array_to_string(v_missing, ', '), '')
    WHERE id = p_order_id;
  END IF;

  UPDATE public.orders
  SET payment_status = p_status, payment_reference = p_reference
  WHERE id = p_order_id;

  RETURN 'updated';
END;
$$;

-- Solo la usa la función que recibe los avisos de pago; nunca el navegador.
REVOKE ALL ON FUNCTION public.apply_payment(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_payment(TEXT, TEXT, TEXT) TO service_role;
