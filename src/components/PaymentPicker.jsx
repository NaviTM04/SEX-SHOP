import { useState } from "react";
import yapeLogo from "../assets/yape-logo.png";

function CardArt() {
  return (
    <svg className="pay-art" viewBox="0 0 360 220" aria-hidden="true">
      <g transform="rotate(-7 180 110)">
        <rect x="62" y="34" width="244" height="152" rx="16" fill="rgb(255 255 255 / 18%)" />
        <rect x="50" y="26" width="244" height="152" rx="16" fill="rgb(213 20 56)" />
        <path d="M50 118c70-46 150 24 244-34v78a16 16 0 0 1-16 16H66a16 16 0 0 1-16-16z" fill="rgb(255 255 255 / 12%)" />
        <rect x="72" y="58" width="38" height="28" rx="6" fill="rgb(247 214 150)" />
        <path d="M72 72h38M91 58v28" stroke="rgb(176 132 62)" strokeWidth="1.5" />
        <g fill="rgb(255 255 255)">
          {[72, 120, 168].map((x) => [0, 9, 18, 27].map((dot) => <circle key={x + dot} cx={x + dot + 3} cy="116" r="3" />))}
          <rect x="216" y="111" width="42" height="10" rx="5" />
          <rect x="72" y="146" width="92" height="8" rx="4" opacity=".7" />
          <rect x="222" y="146" width="36" height="8" rx="4" opacity=".7" />
        </g>
      </g>
    </svg>
  );
}

function YapeArt() {
  return (
    <svg className="pay-art" viewBox="0 0 360 220" aria-hidden="true">
      <rect x="118" y="6" width="124" height="230" rx="20" fill="rgb(30 8 38)" />
      <rect x="125" y="13" width="110" height="223" rx="14" fill="rgb(255 255 255)" />
      <image href={yapeLogo} x="153" y="32" width="54" height="54" />
      <rect x="146" y="104" width="68" height="7" rx="3.5" fill="rgb(208 190 214)" />
      <g fill="rgb(243 232 247)" stroke="rgb(116 34 132)" strokeWidth="1.5">
        {[0, 1, 2, 3, 4, 5].map((box) => <rect key={box} x={135 + box * 15.4} y="124" width="13" height="19" rx="3" />)}
      </g>
      <rect x="140" y="162" width="80" height="24" rx="12" fill="rgb(0 200 175)" />
      <path d="M173 174l5 5 9-10" fill="none" stroke="rgb(255 255 255)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AccountArt() {
  return (
    <svg className="pay-art" viewBox="0 0 360 220" aria-hidden="true">
      <rect x="74" y="16" width="212" height="188" rx="18" fill="rgb(255 255 255)" />
      <path d="M74 34a18 18 0 0 1 18-18h176a18 18 0 0 1 18 18v36H74z" fill="rgb(255 230 0)" />
      <circle cx="102" cy="43" r="13" fill="rgb(0 72 132)" />
      <circle cx="102" cy="39" r="4.5" fill="rgb(255 255 255)" />
      <path d="M93 51c2-7 16-7 18 0" fill="rgb(255 255 255)" />
      <rect x="126" y="38" width="86" height="9" rx="4.5" fill="rgb(0 72 132)" />
      {[["Saldo disponible", 92, true], ["Tarjeta guardada", 142, false]].map(([label, y, chosen]) => (
        <g key={label}>
          <rect x="92" y={y} width="176" height="38" rx="9" fill={chosen ? "rgb(226 242 255)" : "rgb(244 246 248)"} />
          <circle cx="112" cy={y + 19} r="7" fill="rgb(255 255 255)" stroke="rgb(0 110 190)" strokeWidth={chosen ? 4.5 : 1.5} />
          <text x="130" y={y + 24} fill="rgb(22 44 66)">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function CardBrands() {
  return (
    <ul className="pay-brands" aria-label="Tarjetas que acepta Mercado Pago">
      <li className="pay-brand-visa">VISA</li>
      <li>
        <svg viewBox="0 0 36 22" role="img" aria-label="Mastercard">
          <circle cx="13" cy="11" r="10" fill="rgb(235 0 27)" />
          <circle cx="23" cy="11" r="10" fill="rgb(247 158 27 / 92%)" />
        </svg>
      </li>
      <li className="pay-brand-amex">American Express</li>
      <li className="pay-brand-diners">Diners Club</li>
    </ul>
  );
}

const methods = [
  {
    id: "tarjeta",
    name: "Tarjeta",
    hint: "Crédito o débito",
    title: "Con tu tarjeta",
    steps: ["Elige tarjeta en la página de Mercado Pago.", "Escribe los datos de tu tarjeta allí, no en Osadía.", "Si tienes cuotas disponibles, las verás antes de confirmar."],
    Art: CardArt,
    note: <><CardBrands /><p className="pay-stage-note">En débito, Visa y Mastercard.</p></>,
  },
  {
    id: "yape",
    name: "Yape",
    hint: "Desde tu celular",
    title: "Con Yape",
    steps: ["Elige Yape en la página de Mercado Pago.", "Escribe el celular asociado a tu Yape.", "Copia el código de aprobación que te muestra la app y confirma."],
    Art: YapeArt,
    note: <p className="pay-stage-note">No necesitas escanear un QR ni enviarnos una captura.</p>,
  },
  {
    id: "cuenta",
    name: "Cuenta Mercado Pago",
    hint: "Saldo o tarjeta guardada",
    title: "Con tu cuenta de Mercado Pago",
    steps: ["Inicia sesión en la página de Mercado Pago.", "Elige tu saldo o una tarjeta que ya tengas guardada.", "Confirma, sin volver a escribir tus datos."],
    Art: AccountArt,
    note: <p className="pay-stage-note">Es opcional: también puedes pagar sin tener una cuenta.</p>,
  },
];

// Encabezado de Métodos de pago: al elegir un medio se ve cómo se paga con él.
export default function PaymentPicker() {
  const [selected, setSelected] = useState(methods[0].id);
  const { title, steps, Art, note } = methods.find(({ id }) => id === selected);

  return (
    <section className="pay-picker" aria-labelledby="pay-title">
      <div className="pay-intro" data-reveal="left">
        <h1 id="pay-title">Elige cómo <em>quieres pagar.</em></h1>
        <p>Todos los pagos se hacen en la página de Mercado Pago. Al terminar, vuelves a Osadía con tu pedido registrado.</p>
        <div className="pay-options" role="group" aria-label="Medios de pago">
          {methods.map(({ id, name, hint }) => (
            <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>
              <strong>{name}</strong>
              <span>{hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pay-stage-wrap" data-reveal="right">
        <div className={`pay-stage pay-stage--${selected}`} aria-live="polite">
          <div className="pay-stage-content" key={selected}>
            <Art />
            <h2>{title}</h2>
            <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
            {note}
          </div>
        </div>
      </div>
    </section>
  );
}
