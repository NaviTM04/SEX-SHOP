import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const allowedOrigins = (Deno.env.get("APP_ORIGINS") ||
  "https://sex-shop-beta.vercel.app,http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
    },
  });
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

serve(async (request) => {
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") {
    if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
      return new Response("Origin not allowed", { status: 403 });
    }
    return new Response("ok", { headers: corsHeaders(origin) });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405, origin);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const secretKey = Deno.env.get("CULQI_SECRET_KEY");
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "");

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("La función no tiene configuradas las credenciales de Supabase.");
    }

    if (!token) {
      return jsonResponse({ error: "Se requiere una sesión válida." }, 401, origin);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: userData, error: userError } = await adminClient.auth.getUser(token);

    if (userError || !userData.user) {
      return jsonResponse({ error: "La sesión no es válida." }, 401, origin);
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentOrders, error: rateError } = await adminClient
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userData.user.id)
      .gte("created_at", oneHourAgo);

    if (rateError) throw rateError;
    if ((recentOrders || 0) >= 10) {
      return jsonResponse(
        { error: "Se alcanzó el límite temporal de pedidos. Inténtalo más tarde." },
        429,
        origin,
      );
    }

    const payload = await request.json();
    const orderInput = payload?.order;
    const sourceId = cleanText(payload?.sourceId, 200);

    if (!orderInput || typeof orderInput !== "object") {
      return jsonResponse({ error: "Datos de pedido incompletos." }, 400, origin);
    }

    const customer = {
      name: cleanText(orderInput.customer?.name, 120),
      email: cleanText(orderInput.customer?.email, 160).toLowerCase(),
      phone: cleanText(orderInput.customer?.phone, 30),
    };
    const shipping = {
      department: cleanText(orderInput.shipping?.department, 80),
      city: cleanText(orderInput.shipping?.city, 80),
      district: cleanText(orderInput.shipping?.district, 80),
      address: cleanText(orderInput.shipping?.address, 240),
    };
    const payment = cleanText(orderInput.payment, 20);
    const delivery = cleanText(orderInput.delivery, 20);
    const idempotencyKey = cleanText(orderInput.idempotency_key, 100);
    const inputItems = Array.isArray(orderInput.items) ? orderInput.items : [];

    if (
      !customer.name ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
      !customer.phone ||
      !shipping.department ||
      !shipping.city ||
      !shipping.district ||
      !shipping.address ||
      delivery !== "delivery" ||
      !idempotencyKey ||
      !["card", "yape", "plin"].includes(payment) ||
      inputItems.length < 1 ||
      inputItems.length > 50
    ) {
      return jsonResponse({ error: "Los datos del pedido no son válidos." }, 400, origin);
    }

    const { data: existingOrder, error: existingOrderError } = await adminClient
      .from("orders")
      .select("*")
      .eq("idempotency_key", idempotencyKey)
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (existingOrderError) throw existingOrderError;
    if (existingOrder) {
      if (existingOrder.payment_status === "processing") {
        return jsonResponse(
          { error: "Este pedido ya está siendo procesado." },
          409,
          origin,
        );
      }
      return jsonResponse({ order: existingOrder }, 200, origin);
    }

    const itemIds = inputItems.map((item) => Number(item?.id));
    const quantities = inputItems.map((item) => Number(item?.quantity));

    if (
      itemIds.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
      quantities.some((quantity) => !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99)
    ) {
      return jsonResponse({ error: "Los productos o cantidades no son válidos." }, 400, origin);
    }

    const uniqueItemIds = [...new Set(itemIds)];
    const quantityById = new Map<number, number>();
    itemIds.forEach((id, index) => {
      quantityById.set(id, (quantityById.get(id) || 0) + quantities[index]);
    });

    const { data: products, error: productsError } = await adminClient
      .from("products")
      .select("id,name,price,stock,is_active")
      .in("id", uniqueItemIds);

    if (productsError) throw productsError;

    const productMap = new Map((products || []).map((product) => [Number(product.id), product]));
    const normalizedItems = [];
    let totalCents = 0;

    for (let index = 0; index < itemIds.length; index += 1) {
      const product = productMap.get(itemIds[index]);
      const quantity = quantities[index];
      const priceCents = Math.round(Number(product?.price || 0) * 100);

      if (!product || !product.is_active || product.stock < (quantityById.get(itemIds[index]) || 0) || priceCents <= 0) {
        return jsonResponse({ error: "Uno de los productos ya no está disponible." }, 409, origin);
      }

      totalCents += priceCents * quantity;
      normalizedItems.push({
        id: product.id,
        name: product.name,
        price: priceCents / 100,
        quantity,
        selectedSize: cleanText(inputItems[index]?.selectedSize, 32),
        selectedColor: cleanText(inputItems[index]?.selectedColor, 40),
      });
    }

    if (totalCents <= 0 || totalCents > 100000000) {
      return jsonResponse({ error: "El total del pedido no es válido." }, 400, origin);
    }

    const orderId = `SS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const baseOrder = {
      id: orderId,
      idempotency_key: idempotencyKey,
      customer,
      shipping,
      items: normalizedItems,
      total: totalCents / 100,
      delivery,
      payment,
      status: "pending",
      user_id: userData.user.id,
      payment_status: payment === "plin" ? "pending" : "processing",
      payment_reference: null,
    };

    const { data: insertedOrder, error: insertError } = await adminClient
      .from("orders")
      .insert(baseOrder)
      .select()
      .single();

    if (insertError) throw insertError;

    if (payment === "plin") {
      return jsonResponse({ order: insertedOrder }, 200, origin);
    }

    if (!secretKey || !sourceId) {
      await adminClient.from("orders").update({ payment_status: "failed" }).eq("id", orderId);
      return jsonResponse({ error: "El pago online no está configurado." }, 503, origin);
    }

    const chargeResponse = await fetch("https://api.culqi.com/v2/charges", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": orderId,
      },
      body: JSON.stringify({
        amount: totalCents,
        currency_code: "PEN",
        email: customer.email,
        description: `Pedido ${orderId} en SexShop`,
        source_id: sourceId,
        metadata: { order_id: orderId },
      }),
    });

    const chargePayload = await chargeResponse.json();
    const paymentStatus = chargeResponse.ok ? "paid" : "failed";
    const paymentReference = chargePayload?.id || null;
    const { data: updatedOrder, error: updateError } = await adminClient
      .from("orders")
      .update({
        payment_status: paymentStatus,
        payment_reference: paymentReference,
      })
      .eq("id", orderId)
      .select()
      .single();

    if (updateError) throw updateError;

    if (!chargeResponse.ok) {
      return jsonResponse(
        { error: chargePayload?.user_message || "Culqi rechazó el pago." },
        402,
        origin,
      );
    }

    return jsonResponse({ order: updatedOrder }, 200, origin);
  } catch (error) {
    console.error("create-culqi-charge error:", error);
    return jsonResponse({ error: "No se pudo procesar el pedido." }, 500, origin);
  }
});
