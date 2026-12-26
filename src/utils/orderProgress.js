const DAY = 24 * 60 * 60 * 1000;

export const ORDER_STEPS = ["Pago confirmado", "Coordinamos la entrega", "Entregado"];

export const orderDate = (value) => {
  const date = new Date(value);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString("es-PE", { day: "numeric", month: "long", ...(sameYear ? {} : { year: "numeric" }) });
};

// El avance sale del pago y del estado que se marca en el panel de administración.
export function orderProgress({ status, payment_status: payment }) {
  if (payment === "refunded") return { label: "Pago devuelto", tone: "muted", text: "El pago de este pedido fue devuelto." };
  if (status === "cancelled") return { label: "Cancelado", tone: "muted", text: "Este pedido fue cancelado. Si tienes dudas, escríbenos." };
  if (payment !== "paid") return { label: "Pago pendiente", text: "Todavía no recibimos el pago. Si ya pagaste, la confirmación puede tardar unos minutos." };
  if (status === "completed") return { label: "Entregado", tone: "done", step: 3 };
  if (status === "contacted") return { label: "Coordinando la entrega", step: 2, text: "Te escribiremos para acordar cómo y cuándo llega." };
  return { label: "Pago confirmado", step: 1, text: "Estamos preparando tu pedido." };
}

// Los intentos de pago que no terminaron no son compras: solo se muestran los recientes.
export const isVisibleOrder = ({ payment_status: payment, created_at: created }) =>
  ["paid", "refunded", "processing"].includes(payment) || (payment === "pending" && Date.now() - new Date(created) < DAY);
