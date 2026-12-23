# Auditoría del 23 de diciembre de 2026

Revisión del código, la base de datos real y la página publicada. Las pruebas en la base se hicieron en
transacciones que se deshacen. Sustituye al informe del 11 de diciembre, que sigue más abajo como historial.

**Corrección al informe anterior:** S-11 y S-12 figuran como corregidos, pero `supabase-schema.sql` nunca se
ejecutó en la base real. S-04 (descuento de stock) ya está resuelto en `stock-por-venta.sql`.

| ID | Falla | Riesgo | Dónde se corrige |
|----|-------|--------|------------------|
| V-01 | `/checkout?status=approved` mostraba «Pago confirmado» sin comprobar el pedido | Alto | `Checkout.jsx`, `utils/mercadopago.js` |
| V-02 | El panel solo pedía contraseña | Alto | `is_admin()`, `AdminLogin.jsx`, `MfaPanel.jsx` |
| V-03 | Un reclamo con datos trucados impedía abrir la sección Reclamos | Alto | `ClaimsPanel.jsx`, `register_claim()` |
| V-04 | Reclamos sin límite de envíos | Alto | `register_claim()`, `hit_rate_limit()` |
| V-05 | El enlace de pago no vencía y conservaba el precio antiguo | Medio | `create-mercadopago-preference` |
| V-06 | El límite de pedidos era por sesión, y las sesiones anónimas son gratis | Medio | `create-mercadopago-preference`, `hit_rate_limit()` |
| V-07 | Devolver un cobro duplicado marcaba como devuelto el pedido bien pagado | Medio | `apply_payment()` |
| V-08 | Vite 8.3.5 con una falla crítica (GHSA-p4f5-76q4-ffq7), solo en desarrollo | Medio | `package-lock.json` |
| V-09 | Permisos de más, fotos listables y sin límites de precio, stock y archivos | Bajo | `supabase-schema.sql` |
| V-10 | CSP abierta a cualquier proyecto de Supabase, CORS con localhost por defecto y librería sin versión fija | Bajo | `vercel.json`, Edge Functions |

**Orden para aplicarlo:** `supabase-schema.sql`, `libro-reclamaciones.sql`, `stock-por-venta.sql`, las dos Edge
Functions y, al final, la página.

**Riesgos aceptados**

- El webhook no rechaza avisos por antigüedad: podría perderse un pago real, y cada aviso se vuelve a
  consultar en Mercado Pago.
- Un pedido cancelado puede pagarse con el enlace ya emitido hasta que venza, a las 24 horas.
- Quien use muchas conexiones distintas puede repartir los envíos. Para eso hace falta CAPTCHA.

**Pendiente en paneles:** activar la verificación en dos pasos del administrador, CAPTCHA (Turnstile) y, con
el plan Pro, la protección contra contraseñas filtradas.

---

# Auditoría de seguridad (SAST) — Osadía

**Fecha:** 11 de diciembre de 2026
**Alcance:** frontend React/Vite (`src/`), Edge Functions (`supabase/functions/`), esquema SQL
(`supabase-schema.sql`), configuración de despliegue (`vercel.json`, `index.html`) y dependencias.
**Método:** revisión estática manual del código + `npm audit` + búsqueda de patrones peligrosos
(`dangerouslySetInnerHTML`, `eval`, `innerHTML`, secretos hardcodeados, URLs `http://`) + revisión de
las políticas RLS y del flujo de pago.

> **Actualización (12 dic 2026):** la pasarela de pago se migró de **Culqi** a **Mercado Pago
> Checkout Pro**. Las referencias a Culqi en este informe describen el estado auditado; la
> configuración vigente está en [`docs/mercadopago.md`](mercadopago.md). Los hallazgos y arreglos
> de seguridad siguen siendo válidos.

> **Límite de esta auditoría:** no es una prueba dinámica (DAST). No se probaron ataques reales contra
> el proyecto de Supabase ni se revisó la configuración del panel (políticas de contraseña, MFA,
> límites de Auth). Esas acciones están listadas en la sección final.

---

## 1. Resumen ejecutivo

| Severidad | Abiertas | Corregidas en este cambio |
|-----------|----------|---------------------------|
| Crítica   | 0        | —                         |
| Alta      | 0        | 1 (CSP rota en producción) |
| Media     | 4        | 2                         |
| Baja      | 6        | 4                         |

**Conclusión:** la base de seguridad es sólida. Los secretos están fuera del navegador, RLS está
activo, los precios se calculan en el servidor y no hay XSS almacenado ni inyección SQL. Los riesgos
restantes son de **configuración de plataforma** (MFA, política de contraseñas, CAPTCHA) y de **lógica
de negocio** (stock no atómico), no de código explotable directamente.

`npm audit`: **0 vulnerabilidades** (info/low/moderate/high/critical = 0).

---

## 2. Hallazgos

| ID | Categoría OWASP | Hallazgo | Severidad | Estado |
|----|-----------------|----------|-----------|--------|
| S-01 | A05 | La CSP bloqueaba Google Fonts y el script inline del tema en producción | Alta | ✅ Corregido |
| S-02 | A02 / A04 | Los pedidos (nombre, teléfono, dirección) se guardaban en `localStorage` del admin | Media | ✅ Corregido |
| S-03 | A01 | Existía un `INSERT` directo a `orders` desde el navegador (código muerto) | Media | ✅ Corregido |
| S-04 | A04 | El stock no se descuenta de forma atómica: dos compras simultáneas pueden sobrevender | Media | ⚠️ Pendiente |
| S-05 | A02 | Comparación no constante del usuario/contraseña del webhook | Baja | ✅ Corregido |
| S-06 | A05 | CORS de la Edge Function cae en `localhost:5173` si falta `APP_ORIGINS` | Media | ⚠️ Config |
| S-07 | A06 | `@supabase/supabase-js@2` sin versión fija en las Edge Functions (esm.sh) | Baja | ⚠️ Pendiente |
| S-08 | A07 | Sin MFA ni política de contraseñas/contraseñas filtradas en Supabase | Media | ⚠️ Panel |
| S-09 | A04 / A07 | Sin CAPTCHA ni protección anti-bot en registro/checkout | Media | ⚠️ Panel |
| S-10 | A05 | Faltaban `COOP`, `CORP` y `X-Permitted-Cross-Domain-Policies` | Baja | ✅ Corregido |
| S-11 | A05 / A08 | Bucket sin límite de tamaño ni tipos MIME a nivel de servidor | Baja | ✅ Corregido |
| S-12 | A03 / A04 | `products.price` y `products.stock` sin restricción `>= 0` | Baja | ✅ Corregido |
| S-13 | A05 | `img-src https:` permite cargar imágenes de cualquier dominio | Baja | ✅ Aceptado |
| S-14 | A08 | Terceros sin SRI ni versión fija (Google Fonts, esm.sh) | Baja | ⚠️ Recomendación |
| S-15 | A09 | Sin registro de auditoría de acciones administrativas | Baja | ⚠️ Recomendación |
| S-16 | A04 | Los pedidos quedan `pending` hasta que el webhook confirma el pago; límite 10/h por usuario | Baja | ✅ Aceptado |
| S-17 | A07 | Los errores de Auth se muestran tal cual llegan de Supabase | Baja | ✅ Aceptado |
| S-18 | A02 | `.env` dentro de OneDrive (sincronización a la nube) | Baja | ⚠️ Recomendación |

---

## 3. Detalle por categoría (OWASP Top 10:2021)

### A01 — Control de acceso roto

**Estado: correcto**, con una mejora aplicada.

Lo que ya está bien:

- RLS activo en `products`, `orders` y `storage.objects` (`supabase-schema.sql`).
- El rol admin se lee de `app_metadata` (`is_admin()` y `isAdminUser`), **no** de
  `user_metadata` (que el usuario sí puede modificar). Correcto.
- `orders` **no tiene política de INSERT**: el navegador no puede crear pedidos aunque llame a la
  API. Solo la Edge Function con `service_role` los crea.
- La Edge Function valida el JWT con `adminClient.auth.getUser(token)` antes de cobrar.

Mejora aplicada (S-03): `ShopContext.createOrder` todavía contenía una rama que insertaba pedidos
directamente desde el navegador. Era inalcanzable en producción y RLS la bloqueaba, pero era una
puerta que podía reactivarse por error si alguien añadía una política de INSERT. Se eliminó: ahora
los pedidos reales se crean **solo** en `create-mercadopago-preference`.

Recomendación: la ruta `/admin` es pública como UI, pero eso no expone datos (RLS). No requiere
cambio; si se quiere, se puede ocultar el enlace, pero no aporta seguridad real.

---

### A02 — Fallos criptográficos

**Estado: correcto**, con dos mejoras aplicadas.

Lo que ya está bien:

- Todo el sitio va por HTTPS (redirección 308 + HSTS de 1 año + TLS 1.3).
- Las contraseñas las gestiona Supabase Auth (bcrypt/scrypt del lado servidor); nunca pasan por
  nuestro backend ni se almacenan.
- Las claves privadas (`SUPABASE_SERVICE_ROLE_KEY`, `MERCADOPAGO_ACCESS_TOKEN`,
  `MERCADOPAGO_WEBHOOK_SECRET`) solo existen en las Edge Functions vía `Deno.env`.
- La publishable key de Supabase es pública por diseño (la protege el RLS).

Mejoras aplicadas:

- **S-02:** el panel admin guardaba en `localStorage` la lista completa de pedidos (incluía nombre,
  teléfono, correo y dirección). Ahora se mantiene solo en memoria y se borra cualquier copia
  antigua (`ShopContext.jsx`).
- **S-05:** el webhook comparaba credenciales con `===`, lo que filtra información por
  temporización. La firma HMAC de Mercado Pago y las comparaciones del webhook usan comparación en
  tiempo constante (`safeEqual`).

Recomendación (S-18): el `.env` vive en una carpeta de OneDrive. No afecta al código, pero conviene
moverlo a una ruta local no sincronizada o usar el gestor de secretos del hosting.

---

### A03 — Inyección

**Estado: correcto. Sin hallazgos explotables.**

- No hay `dangerouslySetInnerHTML`, `innerHTML`, `eval()` ni `new Function()` en `src/`.
- React escapa todo el contenido dinámico (nombres de producto, descripciones, datos del pedido).
- Las consultas a Supabase usan el cliente oficial (consultas parametrizadas), no SQL concatenado.
- La Edge Function normaliza el texto con `cleanText(value, maxLength)` y valida tipos/rangos.
- El webhook construye la URL de Mercado Pago con un identificador de pago numérico y
  `encodeURIComponent(paymentId)`.
- `JSON.parse(event.data)` está dentro de `try/catch`.

Mejora aplicada (S-12): se añadieron restricciones `CHECK (price >= 0)` y `CHECK (stock >= 0)` en
`products` para evitar datos incoherentes por error administrativo.

---

### A04 — Diseño inseguro (lógica de negocio)

**Estado: aceptable, con una tarea pendiente.**

Lo que ya está bien:

- El **total se recalcula en el servidor** con los precios de la base de datos
  (`create-mercadopago-preference`); el precio que envía el navegador se ignora.
- Se valida `is_active`, stock y cantidades (1–99) antes de cobrar.
- Idempotencia por `idempotency_key` + `X-Idempotency-Key` hacia Mercado Pago.
- Límite de 10 pedidos/hora por usuario.
- La simulación de pago está condicionada a `import.meta.env.DEV`, por lo que **no puede activarse
  en producción**.
- El checkout real exige sesión iniciada.

Pendiente (S-04): el stock se comprueba pero **no se descuenta**. Dos compras simultáneas del último
artículo pasan ambas la validación y se cobran. Arreglo recomendado (transacción atómica en la Edge
Function o función RPC en Postgres):

```sql
-- Función que descuenta stock solo si alcanza (atómica)
create or replace function public.reserve_stock(p_id bigint, p_qty int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare updated int;
begin
  update products
     set stock = stock - p_qty
   where id = p_id and is_active = true and stock >= p_qty;
  get diagnostics updated = row_count;
  return updated = 1;
end;
$$;
```

Llamarla dentro de la Edge Function antes de crear el pedido; si falla, responder `409`.

S-16 (aceptado): el pedido queda `pending` hasta que el webhook de Mercado Pago confirma el pago.
El webhook es la fuente de verdad; el retorno del navegador solo afecta a la interfaz.

---

### A05 — Configuración de seguridad incorrecta

**Estado: bueno; 4 mejoras aplicadas.**

Ya estaba bien:

- HSTS (`max-age=31536000; includeSubDomains`), `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
  `frame-ancestors 'none'`, `form-action 'self'`.
- `upgrade-insecure-requests` en la CSP.
- `verify_jwt = true` en `create-mercadopago-preference` y `verify_jwt = false` solo en el webhook,
  que se autentica con la firma HMAC de Mercado Pago.

Corregido antes de esta auditoría (S-01): la CSP bloqueaba la hoja de Google Fonts (los títulos
caían a Georgia) y el script inline que aplica el tema oscuro. Se movió el tema a
`public/theme-init.js` y se ajustó `style-src`/`font-src`.

Aplicado ahora:

- **S-10:** añadidos `Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Resource-Policy: same-origin` y `X-Permitted-Cross-Domain-Policies: none`.
- **S-11:** el bucket `product-images` ahora declara `file_size_limit = 5 MB` y
  `allowed_mime_types` en el propio servidor (antes solo se validaba en el navegador).

Config pendiente (S-06): si `APP_ORIGINS` no está definido, la Edge Function acepta por defecto
`https://sex-shop-beta.vercel.app` **y `http://localhost:5173`**. Definir `APP_ORIGINS` en Supabase
con el dominio final (sin localhost) cuando se publique.

Aceptado (S-13): `img-src https:` es amplio, pero el admin puede pegar URLs de imágenes externas.
Si se quiere endurecer, limitar a `*.supabase.co`, `images.unsplash.com` y el dominio propio.

---

### A06 — Componentes desactualizados y vulnerables

**Estado: correcto en dependencias; una recomendación.**

- `npm audit`: 0 vulnerabilidades.
- React 19, Vite y Supabase JS actualizados en `package.json`.

Recomendación (S-07): las Edge Functions importan
`https://esm.sh/@supabase/supabase-js@2` sin versión exacta. Fijar una versión concreta (por ejemplo,
la misma del `package-lock.json`) evita que un despliegue futuro traiga cambios inesperados:

```ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
```

Recomendación (S-14): considerar autoalojar las fuentes de Google (`@fontsource`) para eliminar la
dependencia externa y mejorar la privacidad.

---

### A07 — Fallos de identificación y autenticación

**Estado: razonable; depende de la configuración de Supabase.**

Lo que ya está bien:

- El registro exige contraseña de **mínimo 12 caracteres** (validación en cliente,
  `MiCuenta.jsx`), se pide confirmación y el login usa `signInWithPassword` de Supabase.
- La recuperación de contraseña usa el flujo oficial (`resetPasswordForEmail` + `updateUser`).
- La sesión se valida en el servidor en cada cobro (JWT).
- El panel admin expulsa a usuarios sin `app_metadata.role = "admin"`.

Pendiente en el panel de Supabase (S-08):

1. **Auth → Providers → Email**: mínimo de contraseña 12, exigir mayúsculas/números/símbolos y
   activar *Leaked Password Protection* (HaveIBeenPwned).
2. **MFA**: activar TOTP y exigirlo a las cuentas admin.
3. **Confirmación de correo** obligatoria antes de iniciar sesión.
4. Revisar el tiempo de vida del JWT y la rotación de refresh tokens.

Aceptado (S-17): los mensajes de error de Supabase (`Invalid login credentials`) son genéricos y no
permiten enumerar usuarios. No se muestran trazas internas.

---

### A08 — Fallos de integridad de software y datos

**Estado: correcto; recomendaciones menores.**

- El webhook **no confía en el cuerpo del evento**: valida la firma HMAC (`x-signature`) y, con el
  `id` recibido, consulta el pago real a `api.mercadopago.com`. Así un evento falso no puede marcar
  un pedido como pagado.
- `MERCADOPAGO_WEBHOOK_SECRET` protege el endpoint y `MERCADOPAGO_ACCESS_TOKEN` firma las consultas.
- Idempotencia en pedidos y en la preferencia de pago.
- Se verifica que el importe y la moneda (`PEN`) coincidan con el pedido.

Recomendaciones:

- Usar una clave de webhook larga y aleatoria (32+ caracteres).
- Configurar la clave de firma en el panel de Mercado Pago.
- Fijar versiones de dependencias (S-07) y considerar SRI para scripts de terceros (S-14).

---

### A09 — Fallos de registro y monitoreo

**Estado: básico.**

- No se registran datos personales en consola (`console.log` inexistente en `src/`); solo
  `console.warn/error` con mensajes de error.
- Supabase guarda logs de Auth, Edge Functions y consultas.

Recomendación (S-15): registrar en una tabla `admin_audit_log` las acciones sensibles (crear/editar/
borrar producto, cambiar estado de pedido) con `user_id`, acción, entidad y timestamp. Ayuda a
investigar incidentes y a cumplir trazabilidad.

---

### A10 — Falsificación de peticiones del lado servidor (SSRF)

**Estado: sin hallazgos.**

- La única petición saliente del servidor va a un host fijo (`https://api.mercadopago.com`) y el
  identificador se codifica con `encodeURIComponent`.
- El frontend no realiza peticiones a URLs controladas por el usuario.

---

## 4. Cambios aplicados en este commit

| Archivo | Cambio |
|---------|--------|
| `supabase/functions/mercadopago-webhook/index.ts` | Firma HMAC y comparación en tiempo constante |
| `src/context/ShopContext.jsx` | Eliminado el `INSERT` directo a `orders`; pedidos fuera de `localStorage` |
| `vercel.json` | Añadidos `COOP`, `CORP` y `X-Permitted-Cross-Domain-Policies` |
| `supabase-schema.sql` | Bucket con límite de 5 MB y MIME permitidos; `CHECK` de precio/stock |

**Importante:** los cambios de `supabase-schema.sql` hay que ejecutarlos en el SQL Editor de
Supabase para que surtan efecto. Son idempotentes (`IF NOT EXISTS` / `ON CONFLICT`), así que se
pueden correr sobre la base actual sin borrar datos.

---

## 5. Acciones pendientes (paneles, no código)

### Supabase
- [ ] Ejecutar el `supabase-schema.sql` actualizado.
- [ ] Definir `APP_ORIGINS` con el dominio final (sin `localhost`).
- [ ] Activar política de contraseñas (12+, complejidad, *leaked passwords*).
- [ ] Activar MFA para administradores.
- [ ] Exigir confirmación de email.
- [ ] Revisar límites de Auth (rate limits) y expiración de JWT.
- [ ] Rotar `SUPABASE_SERVICE_ROLE_KEY` y `MERCADOPAGO_ACCESS_TOKEN` si alguna vez se compartieron.

### Vercel
- [ ] Cargar `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y
  `VITE_PAYMENT_MODE` en *Environment Variables* antes del build.

### Cloudflare
- [ ] Seguir `docs/cloudflare.md` (WAF, rate limiting, Managed Challenge).
- [ ] Añadir Turnstile si se quiere frenar el registro/checkout automatizado (S-09).

---

## 6. Recomendaciones para el futuro

1. Ejecutar `npm audit` y `npm run lint` en CI (GitHub Actions) en cada PR.
2. Añadir análisis estático automatizado (CodeQL o Semgrep) al repositorio.
3. Revisar la CSP cada vez que se agregue un dominio externo (analytics, mapas, pasarelas).
4. Firmar los commits y proteger la rama `main` en GitHub.
5. Hacer una prueba DAST anual (OWASP ZAP) contra el dominio publicado.
