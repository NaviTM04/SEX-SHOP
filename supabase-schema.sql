-- ============================================================================
-- SCRIPT DE BASE DE DATOS Y STORAGE PARA PANEL ADMINISTRADOR (SUPABASE)
-- Ejecuta este script en el SQL Editor de tu Dashboard de Supabase
-- ============================================================================

-- 1. Tabla de Productos
CREATE TABLE IF NOT EXISTS public.products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  material TEXT DEFAULT 'Silicona médica premium',
  price NUMERIC(10, 2) NOT NULL,
  old_price NUMERIC(10, 2),
  rating NUMERIC(2, 1) DEFAULT 5.0,
  tag TEXT DEFAULT 'Nuevo',
  image TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  stock INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Galería adicional de cada producto (imágenes extra además de la portada `image`).
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Índices para búsqueda veloz por categoría
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- Restricciones de integridad de datos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_price_nonnegative'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_price_nonnegative CHECK (price >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_old_price_nonnegative'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_old_price_nonnegative CHECK (old_price >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_stock_nonnegative'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_stock_nonnegative CHECK (stock >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_images_array'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_images_array CHECK (jsonb_typeof(images) = 'array');
  END IF;
END $$;

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3. Crear Storage Bucket para imágenes de productos (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 4. Solicitudes de pedido recibidas desde el checkout
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer JSONB NOT NULL,
  shipping JSONB NOT NULL,
  items JSONB NOT NULL,
  total NUMERIC(10, 2) NOT NULL,
  delivery TEXT NOT NULL,
  payment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  idempotency_key TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. Endurecimiento de seguridad para producción
-- ============================================================================
-- Asigna el rol desde Supabase Dashboard > Authentication > Users > User
-- Metadata > app_metadata: { "role": "admin" }.
-- Si esa cuenta activó la verificación en dos pasos, también exige el código del celular.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
    AND (
      COALESCE(auth.jwt() ->> 'aal', '') = 'aal2'
      OR NOT EXISTS (
        SELECT 1 FROM auth.mfa_factors
        WHERE user_id = auth.uid() AND status = 'verified'
      )
    );
$$;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_reference TEXT,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

ALTER TABLE public.orders
  ALTER COLUMN user_id SET DEFAULT auth.uid();

-- Reemplazar políticas abiertas por políticas de mínimo privilegio.
DROP POLICY IF EXISTS "Lectura pública de productos" ON public.products;
DROP POLICY IF EXISTS "Lectura pública de productos activos" ON public.products;
DROP POLICY IF EXISTS "Inserción de productos" ON public.products;
DROP POLICY IF EXISTS "Solo admin puede insertar productos" ON public.products;
DROP POLICY IF EXISTS "Actualización de productos" ON public.products;
DROP POLICY IF EXISTS "Solo admin puede actualizar productos" ON public.products;
DROP POLICY IF EXISTS "Eliminación de productos" ON public.products;
DROP POLICY IF EXISTS "Solo admin puede eliminar productos" ON public.products;

CREATE POLICY "Lectura pública de productos activos"
  ON public.products FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Solo admin puede insertar productos"
  ON public.products FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Solo admin puede actualizar productos"
  ON public.products FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Solo admin puede eliminar productos"
  ON public.products FOR DELETE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Recepción pública de solicitudes" ON public.orders;
DROP POLICY IF EXISTS "Clientes pueden crear solicitudes pendientes" ON public.orders;
DROP POLICY IF EXISTS "Lectura de solicitudes para administración" ON public.orders;
DROP POLICY IF EXISTS "Actualización de estado de solicitudes" ON public.orders;
DROP POLICY IF EXISTS "Solo admin puede leer solicitudes" ON public.orders;
DROP POLICY IF EXISTS "Solo admin puede actualizar solicitudes" ON public.orders;

-- Los pedidos se crean exclusivamente desde la Edge Function con service_role.
-- No se permite INSERT directo desde el navegador/anon key.

CREATE POLICY "Solo admin puede leer solicitudes"
  ON public.orders FOR SELECT
  USING (public.is_admin());

-- Cada cliente puede consultar el estado de sus propios pedidos
-- (necesario para confirmar el retorno de Mercado Pago).
DROP POLICY IF EXISTS "Clientes pueden leer sus propios pedidos" ON public.orders;

CREATE POLICY "Clientes pueden leer sus propios pedidos"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Solo admin puede actualizar solicitudes"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_total_nonnegative'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_total_nonnegative CHECK (total >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_status_valid'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_status_valid
      CHECK (status IN ('pending', 'contacted', 'completed', 'cancelled'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_payment_status_valid'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_payment_status_valid
      CHECK (payment_status IN ('pending', 'processing', 'paid', 'failed', 'refunded', 'simulated'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_payment_valid'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_payment_valid
      CHECK (payment IN ('mercadopago', 'card', 'yape', 'plin'));
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_payment_reference
  ON public.orders(payment_reference)
  WHERE payment_reference IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idempotency_key
  ON public.orders(idempotency_key)
  WHERE idempotency_key IS NOT NULL;

DROP POLICY IF EXISTS "Imágenes públicas de productos" ON storage.objects;
DROP POLICY IF EXISTS "Subida de imágenes de productos" ON storage.objects;
DROP POLICY IF EXISTS "Lectura pública de imágenes de productos" ON storage.objects;
DROP POLICY IF EXISTS "Solo admin puede subir imágenes" ON storage.objects;
DROP POLICY IF EXISTS "Solo admin puede actualizar imágenes" ON storage.objects;
DROP POLICY IF EXISTS "Solo admin puede eliminar imágenes" ON storage.objects;

-- Las fotos se ven por su dirección pública, que no usa esta política.
-- Sin ella, cualquiera podría pedir la lista completa de archivos.
DROP POLICY IF EXISTS "Solo admin puede listar imágenes" ON storage.objects;
CREATE POLICY "Solo admin puede listar imágenes"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Solo admin puede subir imágenes"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Solo admin puede actualizar imágenes"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Solo admin puede eliminar imágenes"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'product-images' AND public.is_admin());


-- ============================================================================
-- 6. Permisos mínimos: Supabase concede todo por defecto, incluido TRUNCATE,
--    que las políticas RLS no controlan.
-- ============================================================================
REVOKE ALL ON public.products, public.orders FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT ON public.orders TO authenticated;
-- El panel solo cambia el estado: nadie puede marcar un pedido como pagado desde el navegador.
GRANT UPDATE (status) ON public.orders TO authenticated;

REVOKE ALL ON SEQUENCE public.products_id_seq FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SEQUENCE public.products_id_seq TO authenticated;

-- ============================================================================
-- 7. Límite de intentos por hora
-- ============================================================================
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- Guarda una huella de la conexión, no la dirección, y se borra pasada una hora.
CREATE TABLE IF NOT EXISTS private.rate_events (
  bucket TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_rate_events ON private.rate_events(bucket, created_at);
CREATE INDEX IF NOT EXISTS idx_rate_events_created ON private.rate_events(created_at);
ALTER TABLE private.rate_events ENABLE ROW LEVEL SECURITY;

-- Anota un intento y devuelve false si ya se alcanzó el máximo.
CREATE OR REPLACE FUNCTION public.hit_rate_limit(p_action TEXT, p_who TEXT, p_max INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_bucket TEXT := p_action || ':' || pg_catalog.md5(p_who);
BEGIN
  -- Sin este bloqueo, varias solicitudes a la vez pasarían juntas el límite.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_bucket));
  DELETE FROM private.rate_events WHERE created_at < pg_catalog.now() - INTERVAL '1 hour';

  IF (SELECT COUNT(*) FROM private.rate_events WHERE bucket = v_bucket) >= p_max THEN
    RETURN false;
  END IF;

  INSERT INTO private.rate_events (bucket) VALUES (v_bucket);
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.hit_rate_limit(TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(TEXT, TEXT, INTEGER) TO service_role;
