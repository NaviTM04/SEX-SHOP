# Mercado Pago — Checkout Pro

Integración de pagos de Osadía con **Mercado Pago Checkout Pro**. El cliente elige tarjeta,
Yape u otro medio dentro de la página segura de Mercado Pago y vuelve a la tienda; el pedido se
confirma automáticamente por webhook.

```
Checkout (React)
   │  POST /functions/v1/create-mercadopago-preference  (JWT del cliente)
   ▼
Edge Function ── valida productos, stock y precios ── crea pedido "pending"
   │  POST https://api.mercadopago.com/checkout/preferences
   ▼
Mercado Pago (init_point) ──► el cliente paga
   │
   ├── back_urls ──► /checkout?status=approved|pending|failure&external_reference=SS-...
   └── webhook ───► /functions/v1/mercadopago-webhook
                        └── consulta el pago real y actualiza orders.payment_status
```

## 1. Requisitos

- Cuenta de Mercado Pago Perú (para cobrar en soles).
- Proyecto de Supabase con las Edge Functions desplegadas.
- En Supabase Dashboard → **Authentication → Sign In / Providers**, habilitar
  **Anonymous Sign-Ins**. El comprador no crea una cuenta visible ni una contraseña; Supabase
  genera una sesión técnica anónima para proteger el pedido.
- Se recomienda proteger la creación de sesiones anónimas con CAPTCHA/Cloudflare Turnstile. Para
  activarlo en Supabase también hay que integrar el token del widget en el frontend.
- Dominio público con HTTPS (el `back_urls.success` de `auto_return` debe ser HTTPS).
  En local se usa el modo simulación, no Mercado Pago real.

## 2. Credenciales

En **Mercado Pago Developers → Tus integraciones → tu aplicación → Credenciales**:

| Credencial | Dónde se usa |
|------------|--------------|
| **Access Token** (copiado con el entorno correcto seleccionado en Mercado Pago) | Solo en las Edge Functions (`MERCADOPAGO_ACCESS_TOKEN`) |
| **Clave secreta del webhook** | Solo en la Edge Function del webhook (`MERCADOPAGO_WEBHOOK_SECRET`) |

> El Access Token **nunca** lleva prefijo `VITE_` ni se expone en el navegador.

## 3. Configurar secretos en Supabase

```bash
supabase secrets set \
  MERCADOPAGO_ACCESS_TOKEN="tu-access-token" \
  MERCADOPAGO_WEBHOOK_SECRET="tu-clave-secreta" \
  APP_URL="https://sex-shop-beta.vercel.app" \
  APP_ORIGINS="https://sex-shop-beta.vercel.app"
```

- `APP_URL`: dominio público al que Mercado Pago devuelve al cliente (`/checkout`).
- `APP_ORIGINS`: orígenes permitidos por CORS, separados por coma. **No incluir localhost en
  producción.**

## 4. Desplegar las funciones

Antes de desplegar el webhook, ejecuta `supabase/stock-por-venta.sql`: crea `apply_payment`, que cambia el
estado del pago y descuenta el stock una sola vez por pedido. Un reembolso no repone el stock automáticamente.

```bash
supabase functions deploy create-mercadopago-preference
supabase functions deploy mercadopago-webhook
```

`supabase/config.toml` ya define:

- `create-mercadopago-preference` → `verify_jwt = true` (exige sesión del cliente).
- `mercadopago-webhook` → `verify_jwt = false` (se autentica con la firma de Mercado Pago).

## 5. Configurar el webhook en Mercado Pago

En **Tus integraciones → tu aplicación → Webhooks**:

- **URL de producción:** `https://<project-ref>.supabase.co/functions/v1/mercadopago-webhook`
- **Eventos:** `payment` (pagos).
- Copia la **clave secreta** y guárdala en `MERCADOPAGO_WEBHOOK_SECRET`.

La Edge Function valida la cabecera `x-signature` (HMAC SHA-256) y, además, consulta el pago real
a `https://api.mercadopago.com/v1/payments/{id}` antes de actualizar el pedido. La firma secreta es
obligatoria: si no está configurada, el webhook responde `503` y no procesa pagos. Un evento falso
no puede marcar un pedido como pagado.

## 6. Flujo y estados

| Estado de Mercado Pago | `orders.payment_status` |
|------------------------|--------------------------|
| `approved` | `paid` |
| `pending`, `in_process`, `authorized`, `in_mediation` | `processing` |
| `rejected`, `cancelled` | `failed` |
| `refunded`, `charged_back` | `refunded` |

Al volver a `/checkout`:

- `status=approved` → “Pago confirmado”.
- `status=pending` → “Pago en proceso”.
- `status=failure` → aviso de error y el carrito se conserva para reintentar.

El webhook es la fuente de verdad: si el retorno del navegador y el webhook no coinciden, manda el
webhook.

## 7. Probar en sandbox

1. Usa el Access Token de la sección de prueba del panel (puede empezar por `APP_USR-` o `TEST-`).
2. Crea **usuarios de prueba** en Mercado Pago Developers → *Test users* (comprador y vendedor) e
   inicia sesión con el comprador.
3. Tarjetas de prueba habituales:

| Tarjeta | Número | CVV | Vencimiento |
|---------|--------|-----|-------------|
| Visa | `4509 9535 6623 3704` | `123` | `11/30` |
| Mastercard | `5031 7557 3453 0604` | `123` | `11/30` |
| American Express | `3711 803032 57522` | `1234` | `11/30` |

Para simular el resultado, usa el nombre del titular:

| Nombre en la tarjeta | Resultado |
|----------------------|-----------|
| `APRO` | Pago aprobado |
| `OTHE` | Rechazado por el emisor |
| `FUND` | Fondos insuficientes |
| `SECU` | Error de seguridad |
| `EXPI` | Tarjeta vencida |

Desde el panel de Mercado Pago también puedes enviar una **notificación de prueba** al webhook.

## 8. Pasar a producción

- [ ] Reemplazar el Access Token de prueba por el de producción. El de prueba también puede empezar por `APP_USR-`: distínguelos por la sección del panel (Prueba / Producción), no por el prefijo.
- [ ] Configurar la clave secreta del webhook de producción.
- [ ] Actualizar `APP_URL` y `APP_ORIGINS` con el dominio final.
- [ ] Verificar una compra real de bajo importe.
- [ ] Confirmar que el webhook actualiza `orders.payment_status` a `paid`.
- [ ] Probar un reembolso desde Mercado Pago y comprobar `refunded`.

## 9. Seguridad

- El Access Token solo existe en Supabase (`Deno.env`).
- El comprador obtiene una sesión anónima de Supabase antes del checkout; la Edge Function conserva
  `verify_jwt = true` y asocia el pedido al identificador de esa sesión.
- El precio y el total se recalculan en el servidor; el navegador no puede alterarlos.
- Se valida que el importe y la moneda del pago coincidan con el pedido (`PEN`).
- Se valida la firma del webhook y se consulta el pago real a Mercado Pago.
- Límite de 10 pedidos por hora por usuario.
- Idempotencia por `idempotency_key` y `X-Idempotency-Key` hacia Mercado Pago.

## 10. Problemas comunes

| Síntoma | Causa probable |
|---------|----------------|
| `503 El pago con Mercado Pago aún no está configurado` | Falta `MERCADOPAGO_ACCESS_TOKEN` en Supabase |
| Error de CORS | El dominio no está en `APP_ORIGINS` |
| El pago se aprueba pero el pedido sigue `pending` | Webhook mal configurado o URL incorrecta |
| Redirige a `localhost` | `APP_URL` sin configurar |
| “Firma inválida” | `MERCADOPAGO_WEBHOOK_SECRET` no coincide con el panel |
