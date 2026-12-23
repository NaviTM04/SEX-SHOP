import { Link } from "react-router-dom";
import { Check, Headphones, Package, ShieldCheck, Truck } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { openWhatsApp } from "../utils/whatsapp";

const FREE_SHIPPING_FROM = 150;

const perks = [
  { Icon: ShieldCheck, title: "Compra 100% segura", detail: "Paga con tarjeta o Yape", to: "/metodos-de-pago" },
  { Icon: Package, title: "Empaques discretos", detail: "Mira cómo llega tu pedido", to: "/envios-discretos" },
  { Icon: Headphones, title: "Atención personalizada", detail: "Te ayudamos a elegir", action: openWhatsApp },
];

export default function BenefitsStrip() {
  const { cartTotal } = useShop();
  const missing = FREE_SHIPPING_FROM - cartTotal;
  const reached = missing <= 0;
  const progress = Math.min(1, cartTotal / FREE_SHIPPING_FROM);

  return (
    <section className="perks" aria-label="Ventajas de comprar con nosotros">
      <div className={reached ? "perks-shipping is-reached" : "perks-shipping"}>
        <p>
          {reached ? <strong>Tu envío es gratis</strong>
            : cartTotal > 0 ? <>Te faltan <strong>S/ {missing.toFixed(2)}</strong> para el envío gratis</>
            : <><strong>Envío gratis</strong> desde S/ {FREE_SHIPPING_FROM}</>}
        </p>
        <div className="perks-road" style={{ "--progress": progress }} aria-hidden="true">
          <span className="perks-truck"><Truck size={18} strokeWidth={1.9} /></span>
          <span className="perks-goal">{reached ? <Check size={16} strokeWidth={2.6} /> : `S/ ${FREE_SHIPPING_FROM}`}</span>
        </div>
      </div>
      <ul>
        {perks.map(({ Icon, title, detail, to, action }) => {
          const content = <>
            <Icon strokeWidth={1.6} aria-hidden="true" />
            <span><strong>{title}</strong><small>{detail}</small></span>
          </>;
          return <li key={title}>{to
            ? <Link className="perks-item" to={to}>{content}</Link>
            : <button className="perks-item" type="button" onClick={action}>{content}</button>}</li>;
        })}
      </ul>
    </section>
  );
}
