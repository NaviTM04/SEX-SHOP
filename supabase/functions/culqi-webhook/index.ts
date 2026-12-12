import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

function unauthorized() {
  return new Response(JSON.stringify({ error: "No autorizado." }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}

// Comparación en tiempo constante para no filtrar el secreto por temporización.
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

function hasValidBasicAuth(request: Request) {
  const username = Deno.env.get("CULQI_WEBHOOK_USERNAME");
  const password = Deno.env.get("CULQI_WEBHOOK_PASSWORD");
  if (!username || !password) return false;

  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Basic ")) return false;

  try {
    const received = atob(authorization.slice(6));
    return safeEqual(received, `${username}:${password}`);
  } catch {
    return false;
  }
}

serve(async (request) => {
  if (request.method !== "POST" || !hasValidBasicAuth(request)) {
    return unauthorized();
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const secretKey = Deno.env.get("CULQI_SECRET_KEY");

    if (!supabaseUrl || !serviceRoleKey || !secretKey) {
      throw new Error("Faltan secretos para procesar el webhook.");
    }

    const event = await request.json();
    const eventData = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    const resourceId = eventData?.id;

    if (!resourceId || typeof resourceId !== "string") {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const resourcePath = event.type?.startsWith("refund")
      ? "refunds"
      : event.type?.startsWith("order")
        ? "orders"
        : "charges";

    const resourceResponse = await fetch(
      `https://api.culqi.com/v2/${resourcePath}/${encodeURIComponent(resourceId)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!resourceResponse.ok) {
      return new Response(JSON.stringify({ error: "No se pudo verificar el evento." }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const resource = await resourceResponse.json();
    const orderId = resource.metadata?.order_id || resource.metadata?.order_number;

    if (!orderId) {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const status =
      resourcePath === "refunds" || event.type?.includes("refund")
        ? "refunded"
        : ["paid", "succeeded", "captured"].includes(resource.status)
          ? "paid"
          : "failed";

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { error } = await adminClient
      .from("orders")
      .update({
        payment_status: status,
        payment_reference: resource.id,
      })
      .eq("id", String(orderId));

    if (error) throw error;

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("culqi-webhook error:", error);
    return new Response(JSON.stringify({ error: "Error procesando webhook." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
