import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const MERCADOPAGO_API = "https://api.mercadopago.com";

const paymentStatusMap: Record<string, string> = {
  approved: "paid",
  authorized: "processing",
  in_process: "processing",
  in_mediation: "processing",
  pending: "pending",
  rejected: "failed",
  cancelled: "failed",
  refunded: "refunded",
  charged_back: "refunded",
};

function json(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function safeEqual(a: string, b: string) {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;

  let diff = 0;
  for (let index = 0; index < aBytes.length; index += 1) {
    diff |= aBytes[index] ^ bBytes[index];
  }
  return diff === 0;
}

async function hasValidSignature(
  request: Request,
  dataId: string,
  secret: string,
) {
  const signature = request.headers.get("x-signature") || "";
  const requestId = request.headers.get("x-request-id") || "";
  const parts: Record<string, string> = {};

  for (const part of signature.split(",")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key && value) parts[key] = value;
  }

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const manifest = `id:${String(dataId).toLowerCase()};request-id:${requestId};ts:${ts};`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(manifest),
  );
  const expected = Array.from(new Uint8Array(mac))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return safeEqual(expected, v1.toLowerCase());
}

serve(async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Método no permitido." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
    const webhookSecret = Deno.env.get("MERCADOPAGO_WEBHOOK_SECRET");

    if (!supabaseUrl || !serviceRoleKey || !accessToken) {
      throw new Error("Faltan secretos para procesar el webhook.");
    }

    const url = new URL(request.url);
    let body: Record<string, unknown> = {};

    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body || typeof body !== "object") {
      body = {};
    }

    // Mercado Pago avisa cada pago dos veces: con firma (type y data.id) y por la vía
    // antigua sin firma válida (topic e id). La antigua se recibe y se ignora.
    const eventType =
      (typeof body.type === "string" && body.type) ||
      url.searchParams.get("type") ||
      "";
    const rawDataId =
      (body.data as Record<string, unknown> | undefined)?.id ??
      url.searchParams.get("data.id");
    const dataId = rawDataId == null ? "" : String(rawDataId);

    // Solo se procesan pagos; otros eventos se ignoran.
    if (eventType !== "payment" || !dataId) {
      return json({ received: true }, 200);
    }

    if (!webhookSecret) {
      console.error("MERCADOPAGO_WEBHOOK_SECRET no configurado; se rechazó el pago.");
      return json({ error: "Webhook no configurado." }, 503);
    }

    if (!(await hasValidSignature(request, dataId, webhookSecret))) {
      return json({ error: "Firma inválida." }, 401);
    }

    const paymentResponse = await fetch(
      `${MERCADOPAGO_API}/v1/payments/${encodeURIComponent(dataId)}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    // El pago puede tardar unos segundos en estar disponible. Mercado Pago solo
    // reintenta si la respuesta no es 2xx, por eso aquí no se responde 200.
    if (paymentResponse.status === 404) {
      return json({ error: "El pago aún no está disponible." }, 503);
    }

    if (!paymentResponse.ok) {
      throw new Error(`Mercado Pago respondió ${paymentResponse.status}.`);
    }

    const payment = await paymentResponse.json();
    const orderId = payment?.external_reference;

    if (!orderId) {
      return json({ received: true }, 200);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: order, error: orderError } = await adminClient
      .from("orders")
      .select("id,total")
      .eq("id", String(orderId))
      .maybeSingle();

    if (orderError) throw orderError;
    if (!order) {
      return json({ received: true }, 200);
    }

    const amountCents = Math.round(Number(payment.transaction_amount || 0) * 100);
    const totalCents = Math.round(Number(order.total || 0) * 100);

    if (payment.currency_id !== "PEN" || amountCents !== totalCents) {
      console.warn("Pago con importe o moneda distinta al pedido:", {
        orderId: order.id,
        amountCents,
        totalCents,
        currency: payment.currency_id,
      });
      return json({ received: true }, 200);
    }

    const paymentStatus =
      paymentStatusMap[payment.status as string] || "processing";

    // La base de datos decide si el cambio procede y descuenta el stock una sola vez.
    const { data: applied, error: applyError } = await adminClient.rpc("apply_payment", {
      p_order_id: order.id,
      p_status: paymentStatus,
      p_reference: String(payment.id),
    });

    if (applyError) throw applyError;
    if (applied === "duplicate") {
      console.warn("Segundo cobro del mismo pedido; devolver desde Mercado Pago:", {
        orderId: order.id,
        paymentId: String(payment.id),
      });
    }

    return json({ received: true }, 200);
  } catch (error) {
    console.error("mercadopago-webhook error:", error);
    return json({ error: "Error procesando webhook." }, 500);
  }
});
