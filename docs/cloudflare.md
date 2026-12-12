# Cloudflare para Osadía (HTTPS obligatorio, WAF y protección contra bots)

Guía para poner **Cloudflare** delante del dominio propio, con el sitio alojado en **Vercel**.

> **Situación de partida (verificada):** el sitio se sirve directo desde Vercel (`server: Vercel`,
> sin `cf-ray`). HTTPS ya es obligatorio (`http → 308 → https`) y ya se envía HSTS, CSP y
> `X-Frame-Options: DENY` desde `vercel.json`. Lo que falta es el WAF y la protección contra bots,
> y eso **solo se puede activar en el panel de Cloudflare**, no en el código.

> **Importante:** `sex-shop-beta.vercel.app` **no** se puede poner detrás de Cloudflare
> (no controlas el DNS de `vercel.app`). Necesitas un dominio propio (ej. `osadia.pe`)
> apuntado a Cloudflare y registrado como *custom domain* en Vercel.

---

## 0. Requisitos

- Dominio propio con acceso al registrador (para cambiar los nameservers).
- Cuenta en Cloudflare (el plan **Free** ya incluye WAF gestionado, reglas personalizadas,
  rate limiting básico y *Bot Fight Mode*; los límites exactos dependen del plan vigente).
- Proyecto de Vercel con el dominio agregado (Settings → Domains).

---

## 1. Agregar el dominio a Cloudflare

1. Cloudflare → **Add a site** → escribe el dominio → plan **Free**.
2. Cloudflare te dará **2 nameservers** (ej. `ada.ns.cloudflare.com`, `bob.ns.cloudflare.com`).
3. En tu **registrador**, reemplaza los nameservers actuales por esos dos.
4. Espera la propagación (normalmente < 1 h, máximo 24 h). Cloudflare avisa cuando el dominio
   está *Active*.

---

## 2. DNS hacia Vercel

Vercel indica el registro exacto en **Project → Settings → Domains**. Con Cloudflare lo normal es:

| Tipo | Nombre | Contenido | Proxy | TTL |
|------|--------|-----------|-------|-----|
| `CNAME` | `@` (apex) | `cname.vercel-dns.com` | **Proxied** (naranja) | Auto |
| `CNAME` | `www` | `cname.vercel-dns.com` | **Proxied** (naranja) | Auto |
| `TXT` | `_vercel` | (solo si Vercel lo pide para verificar) | DNS only (gris) | Auto |

Notas:

- Cloudflare soporta **CNAME en el apex** (CNAME flattening), así que no hace falta usar `A`.
- **Elimina** registros viejos en conflicto (`A`/`AAAA` de otro hosting, *parking*, etc.).
- En Vercel, agrega el dominio y configura el redirect `www → apex` (o al revés) desde Vercel,
  no desde Cloudflare, para evitar bucles.
- **Orden recomendado:** primero deja los registros en **DNS only (gris)** hasta que Vercel emita
  el certificado y el sitio cargue; recién entonces activa el proxy naranja. Si activas el proxy
  antes, la validación del certificado de Vercel puede fallar.

---

## 3. HTTPS obligatorio (SSL/TLS)

Cloudflare → **SSL/TLS**:

| Ajuste | Valor |
|--------|-------|
| **Overview → Encryption mode** | **Full (strict)** |
| Edge Certificates → **Always Use HTTPS** | **On** |
| Edge Certificates → **Automatic HTTPS Rewrites** | **On** |
| Edge Certificates → **Minimum TLS Version** | **TLS 1.2** |
| Edge Certificates → **TLS 1.3** | **On** |
| Edge Certificates → **HSTS** | **On**, Max-Age **6 meses**, *Include subdomains* **On**, *No-Sniff* **On** |

> ⚠️ **Nunca** uses `Flexible`: Vercel ya sirve HTTPS y con `Flexible` se produce un bucle de
> redirecciones (`ERR_TOO_MANY_REDIRECTS`) o error `525`.
>
> *Preload* de HSTS déjalo **desactivado** salvo que quieras comprometerte de forma permanente y
> enviar el dominio a `hstspreload.org` (revertirlo tarda meses).

El código ya complementa esto con `Strict-Transport-Security` y
`upgrade-insecure-requests` en `vercel.json`.

---

## 4. WAF

Cloudflare → **Security → WAF**.

### 4.1 Reglas gestionadas

- **Cloudflare Managed Ruleset** → **On**.
- **Cloudflare OWASP Core Ruleset** → On si el plan lo permite (empieza en *Paranoia Level 1*).

### 4.2 Reglas personalizadas (Custom rules)

Ejemplos listos para pegar en el editor de expresiones:

**A. Bloquear rutas de escaneo típicas**

```
(starts_with(http.request.uri.path, "/wp-admin")) or
(starts_with(http.request.uri.path, "/wp-login")) or
(http.request.uri.path contains "/.env") or
(http.request.uri.path contains "/.git")
```

Acción: **Block**.

**B. Reto gestionado en áreas privadas con amenaza alta**

```
(starts_with(http.request.uri.path, "/admin") or
 starts_with(http.request.uri.path, "/checkout") or
 starts_with(http.request.uri.path, "/mi-cuenta")) and
(cf.threat_score gt 10)
```

Acción: **Managed Challenge**.

**C. Métodos no estándar sobre páginas**

```
(http.request.method ne "GET") and
(http.request.method ne "HEAD") and
(http.request.method ne "POST") and
(http.request.method ne "OPTIONS")
```

Acción: **Block**.

### 4.3 Rate limiting

| Ruta | Límite | Acción |
|------|--------|--------|
| `/checkout*`, `/admin*` | 20 req / 1 min por IP | Block 60 s |
| `/` (resto del sitio) | 120 req / 1 min por IP | Managed Challenge |

> El WAF **solo ve el tráfico del dominio**. La app habla directo con
> `*.supabase.co` (login, productos, pedidos, Edge Functions), y eso **no pasa por Cloudflare**.
> Ahí la protección real es el **RLS** de Supabase y el rate limit que ya existe en
> `supabase/functions/create-culqi-charge` (máximo 10 pedidos/hora por usuario).

---

## 5. Protección contra bots

Cloudflare → **Security → Bots**.

### Opción recomendada (compatible con la CSP actual)

1. **Bot Fight Mode: Off**.
2. Deja activadas las **Managed Rules** + los **Managed Challenge** de la sección 4.
3. Si quieres verificación real en checkout/contacto, integra **Turnstile** (ver §7).

### Opción rápida (plan Free)

Activa **Bot Fight Mode**. Ten en cuenta:

- Cloudflare inyecta un reto en la página; con la CSP actual
  (`script-src 'self' https://checkout.culqi.com`) los scripts de `/cdn-cgi/` del mismo origen
  sí cargan, pero si el reto se sirve **inline** el navegador lo bloqueará y el usuario verá
  un fallo silencioso.
- Si eso ocurre, la solución correcta **no** es agregar `'unsafe-inline'`, sino apagar
  Bot Fight Mode y usar **Managed Challenge** vía WAF (que carga el reto desde `/cdn-cgi/`).

Ajustes complementarios en **Security → Settings**:

- **Security Level:** Medium (subir a High solo si hay ataques).
- **Browser Integrity Check:** On.
- **Challenge Passage:** 30 minutos.
- **Under Attack Mode:** solo de forma temporal; rompe caché y puede afectar al SPA.

---

## 6. Caché y rendimiento (evitar el "doble CDN" roto)

Cloudflare → **Caching**:

| Ajuste | Valor |
|--------|-------|
| Caching Level | Standard |
| Browser Cache TTL | **Respect Existing Headers** |
| Always Online | On |

**Cache Rule obligatoria** (Caching → Cache Rules): no cachear el documento HTML.

```
(http.request.uri.path eq "/") or
(http.request.uri.path eq "/index.html") or
(starts_with(http.request.uri.path, "/checkout")) or
(starts_with(http.request.uri.path, "/carrito")) or
(starts_with(http.request.uri.path, "/mi-cuenta")) or
(starts_with(http.request.uri.path, "/admin"))
```

Acción: **Bypass cache**.

En **Speed → Optimization**:

- **Rocket Loader: Off** (rompe apps React).
- **Email Obfuscation: Off** (modifica el HTML).
- **Brotli: On**.
- *Auto Minify / Mirage*: retirados por Cloudflare; no aplica.

El proyecto ya declara `Cache-Control: public, max-age=31536000, immutable` para `/assets/*`
en `vercel.json` (antes Vercel servía los assets con `max-age=0, must-revalidate`). Al dejar
**Respect Existing Headers**, Cloudflare respeta esa cabecera y no la degrada.

---

## 7. Si más adelante se usa Turnstile

Requiere dos cambios, uno en Cloudflare y otro en el código:

1. Cloudflare → **Turnstile** → crear *site* → obtienes `site key` (pública) y `secret key`.
2. La `secret key` va **solo** en una Edge Function (`Deno.env`), nunca con prefijo `VITE_`.
3. Ampliar la CSP de `vercel.json`:

```
script-src 'self' https://checkout.culqi.com https://challenges.cloudflare.com;
frame-src  ... https://challenges.cloudflare.com;
connect-src ... https://challenges.cloudflare.com;
```

---

## 8. Verificación

Con el dominio ya proxificado:

```powershell
powershell -File scripts/verify-deployment.ps1 -Domain osadia.pe -ExpectCloudflare
```

Comprueba DNS, `http → https`, TLS 1.2, HSTS, CSP, `X-Frame-Options`, presencia de `cf-ray`
y que el HTML **no** quede cacheado (`cf-cache-status`).

Resultado esperado:

- `HTTPS` → 200
- `HTTP` → 301/308 hacia `https://`
- `HSTS` → `max-age` ≥ 15552000
- `Cloudflare` → detectado (`cf-ray`)
- `Cache HTML` → `cf-cache-status` distinto de `HIT`
- `Cache assets` → `public, max-age=31536000, immutable`

> Los avisos `CSP` y `Cache assets` desaparecen con el siguiente despliegue: el `vercel.json`
> actualizado todavía no está publicado hasta que Vercel recompile.

También puedes confirmarlo a mano:

```powershell
curl.exe -sI https://osadia.pe | Select-String "server|cf-ray|strict-transport-security|content-security-policy"
```

Debe aparecer `server: cloudflare` y un `cf-ray`.

---

## 9. Riesgos y rollback

| Riesgo | Mitigación |
|--------|------------|
| Bucle de redirecciones / 525 | SSL/TLS en **Full (strict)** |
| Versiones viejas del sitio | Regla de *bypass* para HTML + `Respect Existing Headers` |
| Retos bloqueados por CSP | Managed Challenge en vez de Bot Fight Mode |
| Vercel ve IPs de Cloudflare | Usar `CF-Connecting-IP` si algún día se limita por IP en servidor |
| Certificado de Vercel no emitido | Proxear **después** de validar con DNS only |
| Webhooks de Culqi | Van a Supabase, no pasan por Cloudflare (no se ven afectados) |

**Rollback:** en Cloudflare → DNS, cambia el registro a **DNS only (gris)**. El tráfico vuelve
directo a Vercel sin tocar el código. Como último recurso, *Pause Cloudflare*.

---

## 10. CSP del proyecto (referencia)

La CSP vive en `vercel.json` y se aplica a todas las rutas. Directivas actuales:

| Directiva | Valor | Por qué |
|-----------|-------|---------|
| `default-src` | `'self'` | Todo lo no declarado queda bloqueado |
| `script-src` | `'self' https://checkout.culqi.com` | Sin scripts inline: el tema se aplica desde `/theme-init.js` |
| `style-src` | `'self' 'unsafe-inline' https://fonts.googleapis.com` | Google Fonts + estilos inline de React |
| `font-src` | `'self' data: https://fonts.gstatic.com` | Solo los archivos de Google Fonts |
| `img-src` | `'self' data: blob: https:` | Fotos de producto (Supabase Storage, Unsplash, URLs del admin) |
| `connect-src` | `'self' https://*.supabase.co https://api.culqi.com` | Auth, tablas, storage y pagos |
| `frame-src` | `'self' https://*.supabase.co https://accounts.google.com https://checkout.culqi.com` | Checkout de Culqi y login social |
| `base-uri` | `'self'` | Evita secuestro de `<base>` |
| `object-src` | `'none'` | Sin plugins |
| `frame-ancestors` | `'none'` | No se puede embeber el sitio (anti-clickjacking) |
| `form-action` | `'self'` | Los formularios no pueden enviarse a terceros |
| `upgrade-insecure-requests` | — | Fuerza HTTPS en cualquier subrecurso `http://` |

**Regla de mantenimiento:** si se agrega un recurso externo nuevo (analytics, mapas, pasarela,
CDN de imágenes), hay que añadir su dominio a la directiva correspondiente **en el mismo PR**.
Si no, el navegador lo bloquea y el fallo es silencioso (solo se ve en la consola).

Errores reales que ya se corrigieron con esta CSP:

- La hoja de **Google Fonts** estaba bloqueada → los títulos caían a Georgia en producción.
- El **script inline del tema** estaba bloqueado → el modo oscuro no se aplicaba antes del
  primer pintado. Ahora se carga desde `public/theme-init.js`.
