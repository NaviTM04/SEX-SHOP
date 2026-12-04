const CULQI_SCRIPT_URL = "https://checkout.culqi.com/js/v4";
const publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;

let culqiScriptPromise;

export const isPaymentSimulation =
  import.meta.env.DEV &&
  (import.meta.env.VITE_PAYMENT_MODE === "simulation" || !publicKey);

export function createSimulatedPayment({ amount }) {
  return {
    status: "simulated",
    reference: `SIM-${Date.now().toString(36).toUpperCase()}`,
    amount,
  };
}

function loadCulqiScript() {
  if (window.Culqi) return Promise.resolve(window.Culqi);
  if (culqiScriptPromise) return culqiScriptPromise;

  culqiScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CULQI_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.Culqi);
    script.onerror = () => reject(new Error("No se pudo cargar el checkout seguro de Culqi."));
    document.head.appendChild(script);
  });

  return culqiScriptPromise;
}

export async function openCulqiCheckout({ amount, email, description }) {
  if (!publicKey) {
    throw new Error("Falta configurar VITE_CULQI_PUBLIC_KEY en el archivo .env.");
  }

  const Culqi = await loadCulqiScript();
  if (!Culqi) throw new Error("Culqi no está disponible en este momento.");

  return new Promise((resolve, reject) => {
    Culqi.publicKey = publicKey;
    Culqi.settings({
      title: "SexShop",
      currency: "PEN",
      amount,
      description,
      email,
    });
    Culqi.options({
      lang: "auto",
      installments: false,
      paymentMethods: {
        tarjeta: true,
        yape: true,
        bancaMovil: false,
        agente: false,
        billetera: false,
        cuotealo: false,
      },
    });
    Culqi.culqi = () => {
      if (Culqi.token) {
        const token = Culqi.token.id;
        Culqi.close();
        resolve(token);
        return;
      }

      reject(new Error(Culqi.error?.user_message || "Culqi no pudo completar el token de pago."));
    };
    Culqi.open();
  });
}
