import { Check, Minus } from "lucide-react";
import { Link } from "react-router-dom";
import PaymentPicker from "../../components/PaymentPicker";

const visibility = [
  { data: "Número de tarjeta o código de Yape", store: false, gateway: true },
  { data: "Dirección y teléfono", store: true, gateway: false },
  { data: "Nombre y correo", store: true, gateway: true },
  { data: "Productos y total", store: true, gateway: true },
  { data: "Si el pago fue aprobado", store: true, gateway: true },
];

const outcomes = [
  { id: "paid", title: "Pago confirmado", text: "Verás la referencia de tu pedido. Guárdala para cualquier consulta." },
  { id: "processing", title: "Pago en proceso", text: "Mercado Pago aún lo está revisando. No pagues otra vez: tu pedido ya está registrado." },
  { id: "failed", title: "El pago no se completó", text: "Tu carrito sigue como lo dejaste. Puedes intentarlo de nuevo o usar otro medio." },
];

function Sees({ value }) {
  return value
    ? <span className="pay-sees"><Check size={18} aria-hidden="true" />Sí</span>
    : <span className="pay-sees pay-sees--no"><Minus size={18} aria-hidden="true" />No</span>;
}

export default function PaymentMethods() {
  return (
    <div className="pay-page">
      <PaymentPicker />

      <section className="pay-section pay-visibility" aria-labelledby="pay-visibility-title">
        <div data-reveal>
          <h2 id="pay-visibility-title">Quién ve qué</h2>
          <p>Los datos con los que pagas no pasan por Osadía. Esta es la información que recibe cada parte.</p>
          <p>El detalle completo está en la <Link to="/privacidad-y-seguridad">Política de privacidad</Link>.</p>
        </div>
        <table data-reveal>
          <thead><tr><th scope="col">Dato</th><th scope="col">Osadía</th><th scope="col">Mercado Pago</th></tr></thead>
          <tbody>
            {visibility.map(({ data, store, gateway }) => (
              <tr key={data}><th scope="row">{data}</th><td><Sees value={store} /></td><td><Sees value={gateway} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="pay-section" aria-labelledby="pay-outcomes-title">
        <h2 id="pay-outcomes-title" data-reveal>Qué pasa después de pagar</h2>
        <ul className="pay-outcomes">
          {outcomes.map(({ id, title, text }) => (
            <li key={id} className={`pay-outcome--${id}`} data-reveal><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>
      </section>

      <aside className="pay-section pay-safety" data-reveal aria-labelledby="pay-safety-title">
        <h2 id="pay-safety-title">Antes de pagar, revisa la dirección</h2>
        <p>La página de pago debe empezar por <strong>www.mercadopago.com.pe</strong>. Osadía nunca te pedirá el número de tu tarjeta, tu clave ni un código de Yape por WhatsApp, correo o llamada.</p>
      </aside>
    </div>
  );
}
