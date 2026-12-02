import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { sourceId, amount, email, description, orderId } = await request.json();
    const secretKey = Deno.env.get("CULQI_SECRET_KEY");

    if (!secretKey) throw new Error("CULQI_SECRET_KEY no está configurada.");
    if (!sourceId || !Number.isInteger(amount) || amount <= 0 || !email || !orderId) {
      return new Response(JSON.stringify({ error: "Datos de pago incompletos." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://api.culqi.com/v2/charges", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        currency_code: "PEN",
        email,
        description,
        source_id: sourceId,
        metadata: { order_id: orderId },
      }),
    });

    const payload = await response.json();
    return new Response(JSON.stringify(response.ok ? { charge: payload } : { error: payload }), {
      status: response.ok ? 200 : response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || "Error procesando el pago." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
