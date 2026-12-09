import { Building2, CreditCard, Lock, ShieldCheck, Smartphone, Zap } from "lucide-react";
import plinLogo from "../../assets/plin-logo.png";
import yapeLogo from "../../assets/yape-logo.png";

function YapeBrandLogo() {
  return (
    <span className="payments-logo-yape">
      <img src={yapeLogo} alt="Yape" />
    </span>
  );
}

function CardBrandLogos() {
  return (
    <div className="payments-brand-strip payments-brand-strip--cards" aria-label="Tarjetas compatibles">
      <span className="payments-brand-item payments-brand-visa">VISA</span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-brand-mc" aria-label="Mastercard">
        <svg viewBox="0 0 44 28" role="img" aria-hidden="true">
          <circle cx="15" cy="14" r="10.5" fill="#EB001B" />
          <circle cx="29" cy="14" r="10.5" fill="#F79E1B" fillOpacity="0.92" />
        </svg>
      </span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-brand-amex">
        <span>AMERICAN</span>
        <span>EXPRESS</span>
      </span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-brand-diners">
        <svg viewBox="0 0 28 28" role="img" aria-hidden="true">
          <circle cx="14" cy="14" r="11.5" fill="none" stroke="#00579F" strokeWidth="2.4" />
          <path d="M12.2 8.2v11.6a5.8 5.8 0 0 1 0-11.6Zm3.6 0a5.8 5.8 0 0 1 0 11.6V8.2Z" fill="#00579F" />
        </svg>
        <span>
          <strong>Diners Club</strong>
          <small>INTERNATIONAL</small>
        </span>
      </span>
    </div>
  );
}

function BankBrandLogos() {
  return (
    <div className="payments-brand-strip payments-brand-strip--banks" aria-label="Bancos compatibles">
      <span className="payments-brand-item payments-bank-bcp">
        <i>&gt;</i>BCP<i>&gt;</i>
      </span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-bank-bbva">BBVA</span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-bank-interbank">
        <b aria-hidden="true" />
        <span>Interbank</span>
      </span>
      <span className="payments-brand-divider" aria-hidden="true" />
      <span className="payments-brand-item payments-bank-scotiabank">Scotiabank</span>
    </div>
  );
}

const methods = [
  {
    icon: Smartphone,
    name: "Yape y Plin",
    description: "Opciones de pago móvil contempladas para facilitar tus compras.",
    tag: "Pago móvil",
    renderBrands: () => (
      <div className="payments-brand-strip payments-brand-strip--wallets" aria-label="Billeteras digitales">
        <YapeBrandLogo />
        <span className="payments-brand-divider payments-brand-divider--tall" aria-hidden="true" />
        <span className="payments-logo-plin">
          <img src={plinLogo} alt="Plin" />
        </span>
      </div>
    ),
  },
  {
    icon: CreditCard,
    name: "Tarjetas",
    description: "Pago con tarjeta de débito o crédito mediante una pasarela segura.",
    tag: "Débito y crédito",
    renderBrands: () => <CardBrandLogos />,
  },
  {
    icon: Building2,
    name: "Transferencia",
    description: "Una alternativa prevista para quienes prefieren pagar desde su entidad bancaria.",
    tag: "Banca",
    renderBrands: () => <BankBrandLogos />,
  },
];

const trustPillars = [
  {
    icon: Lock,
    title: "Pago 100% seguro",
    description: "Tus datos están protegidos.",
  },
  {
    icon: Zap,
    title: "Proceso rápido",
    description: "Finaliza tu compra en pocos pasos.",
  },
  {
    icon: ShieldCheck,
    title: "Compra confiable",
    description: "Métodos de pago reconocidos y seguros.",
  },
];

export default function PaymentMethods() {
  return (
    <div className="payments-page">
      <section className="payments-hero">
        <span className="payments-eyebrow">COMPRA CON TRANQUILIDAD</span>
        <h1>
          Elige cómo
          <br />
          <em>quieres pagar.</em>
        </h1>
        <p>
          Estamos preparando distintas formas de pago para que elijas la que
          mejor se adapte a ti.
        </p>
      </section>

      <section className="payments-methods" aria-label="Métodos de pago disponibles y previstos">
        {methods.map(({ icon: Icon, name, description, tag, renderBrands }) => (
          <article className="payments-method-card" data-reveal key={name}>
            <div className="payments-card-head">
              <span className="payments-method-icon">
                <Icon size={24} strokeWidth={1.8} />
              </span>
              <div className="payments-card-titles">
                <span className="payments-method-tag">{tag}</span>
                <h2>{name}</h2>
              </div>
            </div>

            <p>{description}</p>

            {renderBrands()}
          </article>
        ))}
      </section>

      <aside className="payments-trust-bar" data-reveal aria-label="Garantías de pago">
        {trustPillars.map(({ icon: Icon, title, description }) => (
          <div className="payments-trust-item" key={title}>
            <span className="payments-trust-icon">
              <Icon size={24} strokeWidth={1.8} />
            </span>
            <div>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}
