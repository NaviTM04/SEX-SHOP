import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import DiscreetPackage from "../../components/DiscreetPackage";
import { openWhatsApp } from "../../utils/whatsapp";

const steps = [
  { title: "Nos dices dónde", text: "Al pagar te pedimos tu nombre, tu teléfono y la dirección de entrega." },
  { title: "Preparamos tu pedido", text: "Guardamos tus productos en un empaque que no identifica el contenido." },
  { title: "Coordinamos la entrega", text: "Usamos tus datos de contacto solo para acordar cómo y cuándo llega." },
  { title: "Lo recibes", text: "Te llega una caja cerrada, lista para que la abras en privado." },
];

export default function DiscreetShipping() {
  const { hash } = useLocation();

  // Las preguntas frecuentes enlazan directo a la atención personalizada.
  useEffect(() => {
    if (!hash) return undefined;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="shipping-page">
      <div className="shipping-content">
        <section className="shipping-hero" aria-labelledby="shipping-title">
          <div className="shipping-hero-title" data-reveal>
            <span className="shipping-eyebrow">Tu privacidad nos importa</span>
            <h1 id="shipping-title">Recibe tu pedido <em>con discreción.</em></h1>
            <p className="shipping-hero-copy">
              Queremos que compres con confianza. La experiencia de entrega está pensada para cuidar tu privacidad en cada paso.
            </p>
          </div>
        </section>

        <DiscreetPackage />

        <section className="shipping-route" aria-labelledby="shipping-route-title">
          <h2 id="shipping-route-title" data-reveal>Del pago a tu puerta</h2>
          <ol>
            {steps.map(({ title, text }) => <li key={title} data-reveal><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </section>

        <section className="shipping-facts" aria-labelledby="shipping-facts-title">
          <h2 id="shipping-facts-title" data-reveal>Lo que conviene saber</h2>
          <dl>
            <div data-reveal><dt>Costo</dt><dd><strong>Envío gratis desde S/ 150</strong>, según la cobertura disponible. En compras menores, el costo depende de tu ubicación.</dd></div>
            <div data-reveal><dt>Destinos</dt><dd>Enviamos a todo el Perú. El plazo se confirma según tu dirección.</dd></div>
            <div data-reveal><dt>Tu tarjeta</dt><dd>El cobro puede aparecer como “OSADIA” en tu estado de cuenta, sin el detalle de los productos.</dd></div>
            <div data-reveal><dt>Tus datos</dt><dd>Quien entrega recibe tu nombre, tu teléfono y tu dirección. El resto está en la <Link to="/privacidad-y-seguridad">Política de privacidad</Link>.</dd></div>
          </dl>
        </section>

        <section className="shipping-help" id="atencion-personalizada" data-reveal aria-labelledby="shipping-help-title">
          <div>
            <h2 id="shipping-help-title">¿Necesitas coordinar algo especial?</h2>
            <p>Cuéntanos cómo prefieres recibir tu pedido y te orientamos antes de comprar.</p>
          </div>
          <button type="button" onClick={openWhatsApp}>Escribir por WhatsApp</button>
        </section>
      </div>
    </div>
  );
}
