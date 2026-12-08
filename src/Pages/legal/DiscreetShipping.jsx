import {
  ChevronDown,
  Info,
  LockKeyhole,
  MapPin,
  PackageCheck,
  PackageOpen,
  ShieldCheck,
} from "lucide-react";

const serviceDetails = [
  "El costo del envío se informa antes de finalizar la compra.",
  "La cobertura y el plazo se confirman según el destino.",
  "Los datos de entrega se solicitan para coordinar tu pedido.",
];

export default function DiscreetShipping() {
  return (
    <main className="shipping-page">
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

        <section className="shipping-details" id="shipping-details" aria-label="Detalles de la experiencia de envío">
          <article className="shipping-detail-card shipping-detail-card--package" data-reveal>
            <span className="shipping-detail-icon"><PackageOpen size={32} strokeWidth={1.7} /></span>
            <h2>Empaque reservado</h2>
            <span className="shipping-card-divider" aria-hidden="true" />
            <p>La tienda busca cuidar tu privacidad desde la preparación del pedido y mantener discreto el contenido.</p>
          </article>

          <article className="shipping-detail-card shipping-detail-card--coordination" data-reveal>
            <span className="shipping-detail-icon"><MapPin size={32} strokeWidth={1.7} /></span>
            <h2>Entrega coordinada</h2>
            <span className="shipping-card-divider" aria-hidden="true" />
            <p>La dirección y los datos de contacto se solicitan al confirmar la compra para coordinar la entrega.</p>
          </article>

          <article className="shipping-detail-card shipping-detail-card--information" data-reveal>
            <span className="shipping-detail-icon"><PackageCheck size={32} strokeWidth={1.7} /></span>
            <h2>Información clara</h2>
            <span className="shipping-card-divider" aria-hidden="true" />
            <p>El costo y el plazo estimado se mostrarán antes de finalizar el pedido, según la dirección de entrega.</p>
          </article>
        </section>

        <details className="shipping-status" id="shipping-service" data-reveal>
          <summary>
            <span className="shipping-status-title"><Info size={16} /><span><strong>Detalles del servicio</strong><small>Políticas de envío, empaque y privacidad</small></span></span>
            <span className="shipping-status-badges"><span><LockKeyhole size={12} /> Datos reservados</span><span><PackageCheck size={12} /> Envío discreto</span><span><ShieldCheck size={12} /> Soporte directo</span></span>
            <ChevronDown className="shipping-status-chevron" size={17} />
          </summary>
          <div className="shipping-status-content">
            <p>Antes de confirmar tu compra, revisa la información específica del envío disponible para tu dirección.</p>
            <ul>{serviceDetails.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          </div>
        </details>
      </div>
    </main>
  );
}
