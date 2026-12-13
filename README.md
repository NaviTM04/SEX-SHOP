# Osadía — SEX-SHOP

Tienda de bienestar íntimo construida con **React + Vite**, alojada en **Vercel** y con **Supabase** como backend.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

## Variables de entorno

Copia `.env.example` a `.env` y completa los valores. Solo los valores **públicos** van con prefijo `VITE_`
(Supabase publishable key). El `MERCADOPAGO_ACCESS_TOKEN` y el secreto del webhook viven únicamente
en las Edge Functions de Supabase (`Deno.env`).

- Integración de pagos con Mercado Pago: [`docs/mercadopago.md`](docs/mercadopago.md)

## Despliegue y seguridad

- Guía de Cloudflare (HTTPS obligatorio, WAF y bots): [`docs/cloudflare.md`](docs/cloudflare.md)
- Auditoría de seguridad (OWASP Top 10 y arreglos): [`docs/security-audit.md`](docs/security-audit.md)
- Verificación del dominio publicado:
  `powershell -File scripts/verify-deployment.ps1 -Domain tu-dominio.com -ExpectCloudflare`
- Cabeceras de seguridad y caché: `vercel.json`

---

## Plantilla base (Vite)

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
