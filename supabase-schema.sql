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
  description TEXT,
  stock INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para búsqueda veloz por categoría
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3. Crear Storage Bucket para imágenes de productos (público)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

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
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_reference TEXT;

ALTER TABLE public.orders
  ALTER COLUMN user_id SET DEFAULT auth.uid();

-- Reemplazar políticas abiertas por políticas de mínimo privilegio.
DROP POLICY IF EXISTS "Lectura pública de productos" ON public.products;
DROP POLICY IF EXISTS "Inserción de productos" ON public.products;
DROP POLICY IF EXISTS "Actualización de productos" ON public.products;
DROP POLICY IF EXISTS "Eliminación de productos" ON public.products;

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
DROP POLICY IF EXISTS "Lectura de solicitudes para administración" ON public.orders;
DROP POLICY IF EXISTS "Actualización de estado de solicitudes" ON public.orders;

CREATE POLICY "Clientes pueden crear solicitudes pendientes"
  ON public.orders FOR INSERT
  WITH CHECK (status = 'pending' AND total >= 0);

CREATE POLICY "Solo admin puede leer solicitudes"
  ON public.orders FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Solo admin puede actualizar solicitudes"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Imágenes públicas de productos" ON storage.objects;
DROP POLICY IF EXISTS "Subida de imágenes de productos" ON storage.objects;

CREATE POLICY "Lectura pública de imágenes de productos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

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
