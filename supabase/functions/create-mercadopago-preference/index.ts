import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const allowedOrigins = (Deno.env.get("APP_ORIGINS") ||
  "https://sex-shop-beta.vercel.app")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const MERCADOPAGO_API = "https://api.mercadopago.com";

// Pasado este plazo el enlace deja de cobrar: evita pagos con precios o stock antiguos.
const PAYMENT_LINK_HOURS = 24;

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

// Más datos del comprador ayudan a Mercado Pago a no confundir una venta real con un fraude.
function buyerDetails(order: {
  customer?: Record<string, string>;
  shipping?: Record<string, string>;
}) {
  const words = (order.customer?.name || "").split(/\s+/).filter(Boolean);
  const surnames = words.length > 2 ? 2 : words.length - 1;
  const phone = (order.customer?.phone || "").replace(/\D/g, "").replace(/^51(?=\d{9}$)/, "");
  const { address = "", district = "", city = "", department = "" } = order.shipping || {};
  const street = [address, district].filter(Boolean).join(", ");

  return {
    payer: {
      name: words.slice(0, words.length - Math.max(surnames, 0)).join(" "),
      ...(surnames > 0 ? { surname: words.slice(-surnames).join(" ") } : {}),
      email: order.customer?.email,
      ...(phone ? { phone: { area_code: "51", number: phone } } : {}),
      address: { street_name: street },
    },
    shipments: {
      mode: "not_specified",
      receiver_address: {
        street_name: street,
        city_name: city,
        state_name: department,
        country_name: "Perú",
      },
    },
  };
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
    const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
    const appUrl = (Deno.env.get("APP_URL") ||
      "https://sex-shop-beta.vercel.app").replace(/\/+$/, "");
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

    const payload = await request.json();
    const orderInput = payload?.order;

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
    const delivery = cleanText(orderInput.delivery, 20);
    const payment = cleanText(orderInput.payment, 20);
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
      payment !== "mercadopago" ||
      !idempotencyKey ||
      inputItems.length < 1 ||
      inputItems.length > 50
    ) {
      return jsonResponse({ error: "Los datos del pedido no son válidos." }, 400, origin);
    }

    if (!accessToken) {
      return jsonResponse(
        { error: "El pago con Mercado Pago aún no está configurado." },
        503,
        origin,
      );
    }

    const { data: existingOrder, error: existingOrderError } = await adminClient
      .from("orders")
      .select("*")
      .eq("idempotency_key", idempotencyKey)
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (existingOrderError) throw existingOrderError;

    if (existingOrder?.payment_status === "paid") {
      return jsonResponse(
        { order: existingOrder, already_paid: true },
        200,
        origin,
      );
    }

    if (
      existingOrder &&
      (existingOrder.status !== "pending" ||
        existingOrder.payment_status === "refunded" ||
        Date.parse(existingOrder.created_at) + PAYMENT_LINK_HOURS * 3600000 <= Date.now())
    ) {
      return jsonResponse(
        { error: "Este pedido ya no se puede pagar. Recarga la página y vuelve a intentarlo." },
        409,
        origin,
      );
    }

    // Abrir sesiones nuevas es gratis, así que también se limita por conexión.
    const ip = request.headers.get("cf-connecting-ip") ||
      (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const limits: [string, number][] = [[userData.user.id, 10]];
    if (ip) limits.push([ip, 60]);

    for (const [who, max] of limits) {
      const { data: allowed, error: rateError } = await adminClient.rpc("hit_rate_limit", {
        p_action: "order",
        p_who: who,
        p_max: max,
      });
      if (rateError) throw rateError;
      if (!allowed) {
        return jsonResponse(
          { error: "Se alcanzó el límite temporal de pedidos. Inténtalo más tarde." },
          429,
          origin,
        );
      }
    }

    let order = existingOrder;

    if (!order) {
      const itemIds = inputItems.map((item: { id?: unknown }) => Number(item?.id));
      const quantities = inputItems.map(
        (item: { quantity?: unknown }) => Number(item?.quantity),
      );

      if (
        itemIds.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
        quantities.some(
          (quantity) => !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99,
        )
      ) {
        return jsonResponse(
          { error: "Los productos o cantidades no son válidos." },
          400,
          origin,
        );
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

      const productMap = new Map(
        (products || []).map((product) => [Number(product.id), product]),
      );
      const normalizedItems = [];
      let totalCents = 0;

      for (let index = 0; index < itemIds.length; index += 1) {
        const product = productMap.get(itemIds[index]);
        const quantity = quantities[index];
        const priceCents = Math.round(Number(product?.price || 0) * 100);

        if (
          !product ||
          !product.is_active ||
          product.stock < (quantityById.get(itemIds[index]) || 0) ||
          priceCents <= 0
        ) {
          return jsonResponse(
            { error: "Uno de los productos ya no está disponible." },
            409,
            origin,
          );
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
      const { data: insertedOrder, error: insertError } = await adminClient
        .from("orders")
        .insert({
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
          payment_status: "pending",
          payment_reference: null,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      order = insertedOrder;
    }

    const preferenceBody = {
      items: (order.items || []).map((item: {
        id: number;
        name: string;
        quantity: number;
        price: number;
      }) => ({
        id: String(item.id),
        title: item.name,
        description: "Producto de la tienda Osadía",
        category_id: "others",
        quantity: item.quantity,
        unit_price: Number(item.price),
        currency_id: "PEN",
      })),
      payer: {
        name: order.customer?.name,
        email: order.customer?.email,
      },
      external_reference: order.id,
      notification_url: `${supabaseUrl}/functions/v1/mercadopago-webhook`,
      back_urls: {
        success: `${appUrl}/checkout`,
        failure: `${appUrl}/checkout`,
        pending: `${appUrl}/checkout`,
      },
      auto_return: "approved",
      expires: true,
      expiration_date_to: new Date(
        Date.parse(order.created_at) + PAYMENT_LINK_HOURS * 3600000,
      ).toISOString().replace("Z", "+00:00"),
      statement_descriptor: "OSADIA",
      metadata: {
        order_id: order.id,
        user_id: userData.user.id,
      },
    };

    const createPreference = (body: Record<string, unknown>, key: string) =>
      fetch(`${MERCADOPAGO_API}/checkout/preferences`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": key,
        },
        body: JSON.stringify(body),
      });

    let preferenceResponse = await createPreference(
      { ...preferenceBody, ...buyerDetails(order) },
      `${order.id}-full`,
    );

    // Los datos extra son opcionales: si Mercado Pago no los acepta, la venta sigue sin ellos.
    if (preferenceResponse.status === 400) {
      console.warn("Mercado Pago no aceptó los datos extra del comprador; se reintenta sin ellos.");
      await preferenceResponse.body?.cancel();
      preferenceResponse = await createPreference(preferenceBody, order.id);
    }

    const preference = await preferenceResponse.json();

    if (!preferenceResponse.ok || !preference?.id) {
      // Solo el motivo: la respuesta completa puede traer datos del cliente.
      console.error("Mercado Pago preference error:", preferenceResponse.status, preference?.error);

      if (!existingOrder) {
        await adminClient.from("orders").delete().eq("id", order.id);
      }

      return jsonResponse(
        { error: "Mercado Pago no pudo iniciar el pago. Inténtalo nuevamente." },
        502,
        origin,
      );
    }

    const { data: updatedOrder, error: updateOrderError } = await adminClient
      .from("orders")
      .update({ payment_reference: preference.id })
      .eq("id", order.id)
      .neq("payment_status", "paid")
      .select()
      .maybeSingle();

    if (updateOrderError) throw updateOrderError;

    const isTest = accessToken.startsWith("TEST-");
    const initPoint = isTest
      ? preference.sandbox_init_point || preference.init_point
      : preference.init_point;

    if (!initPoint) {
      return jsonResponse(
        { error: "Mercado Pago no devolvió un enlace de pago." },
        502,
        origin,
      );
    }

    return jsonResponse(
      {
        order: updatedOrder || order,
        init_point: initPoint,
        sandbox: isTest,
      },
      200,
      origin,
    );
  } catch (error) {
    console.error("create-mercadopago-preference error:", error);
    return jsonResponse({ error: "No se pudo procesar el pedido." }, 500, origin);
  }
});
