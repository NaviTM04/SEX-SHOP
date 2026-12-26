import { ORDER_STEPS } from "../utils/orderProgress";
import "./OrderRoute.css";

// Recorrido del pedido: pago, coordinación y entrega.
export default function OrderRoute({ step }) {
  return (
    <ol className="acc-route" aria-label="Avance del pedido">
      {ORDER_STEPS.map((label, index) => (
        <li key={label} className={index < step ? "is-on" : undefined} aria-current={index === step - 1 ? "step" : undefined}>{label}</li>
      ))}
    </ol>
  );
}
