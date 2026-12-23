// Integración con Mercado Pago — Checkout Pro.
// El navegador nunca maneja credenciales: la preferencia de pago se crea en una
// Edge Function y aquí solo se recibe el enlace de pago (init_point).

const CHECKOUT_FUNCTION = "create-mercadopago-preference";

// La simulación solo está permitida durante desarrollo local.
export const isPaymentSimulation =
  import.meta.env.DEV &&
  (import.meta.env.VITE_PAYMENT_MODE === "simulation" ||
    !import.meta.env.VITE_PAYMENT_MODE);

export function createSimulatedPayment({ amount }) {
  return {
    status: "simulated",
    reference: `SIM-${Date.now().toString(36).toUpperCase()}`,
    amount,
  };
}

export function readMercadoPagoReturn() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status") || params.get("collection_status") || "";
  const paymentId = params.get("payment_id") || params.get("collection_id") || "";
  let orderId = params.get("external_reference") || "";

  if (!orderId && status) {
    try {
      orderId = sessionStorage.getItem("osadia-last-order") || "";
    } catch {
      orderId = "";
    }
  }

  return { status, paymentId, orderId };
}

// La dirección de retorno la puede escribir cualquiera: quien confirma es el pedido guardado.
// Devuelve "paid", "processing" o "unverified".
export async function confirmMercadoPagoReturn(supabase, orderId, { tries = 5, wait = 2000 } = {}) {
  if (!supabase || !orderId) return "unverified";
  for (let attempt = 1; ; attempt += 1) {
    const { data, error } = await supabase.from("orders").select("payment_status").eq("id", orderId).maybeSingle();
    if (!error && !data) return "unverified";
    if (data?.payment_status === "paid") return "paid";
    // El aviso de Mercado Pago tarda unos segundos: mientras, el pedido puede seguir
    // pendiente o mostrar el rechazo de una tarjeta anterior.
    if (attempt >= tries) return data ? "processing" : "unverified";
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}

export function clearMercadoPagoReturn() {
  try {
    sessionStorage.removeItem("osadia-last-order");
  } catch {
    // Almacenamiento no disponible.
  }

  if (window.location.search) {
    window.history.replaceState({}, "", window.location.pathname);
  }
}

export async function createMercadoPagoPreference({ supabase, order }) {
  const { data, error } = await supabase.functions.invoke(CHECKOUT_FUNCTION, {
    body: { order },
  });

  if (error) {
    // Con un error, la explicación del servidor viene en la respuesta y no en data.
    const detail = await error.context?.json?.().catch(() => null);
    throw new Error(
      detail?.error || "No se pudo iniciar el pago con Mercado Pago. Inténtalo nuevamente."
    );
  }

  if (!data?.init_point && !data?.already_paid) {
    throw new Error(data?.error || "Mercado Pago no devolvió un enlace de pago.");
  }

  if (data.order?.id) {
    try {
      sessionStorage.setItem("osadia-last-order", data.order.id);
    } catch {
      // Almacenamiento no disponible.
    }
  }

  return data;
}
