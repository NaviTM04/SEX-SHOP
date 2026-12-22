import { useState } from "react";

const views = {
  outside: {
    label: "Por fuera",
    title: "Una caja cerrada que no dice qué hay dentro",
    points: [
      "Sin nombres ni fotos de los productos.",
      "La etiqueta lleva solo lo necesario para entregarla: tu nombre, tu dirección y tu teléfono.",
    ],
  },
  inside: {
    label: "Por dentro",
    title: "Lo que elegiste queda entre tú y nosotros",
    points: [
      "Conocen el contenido tú y quien prepara tu pedido.",
      "Ábrela con calma y en privado. Si algo no coincide, escríbenos.",
    ],
  },
};

function Box({ isOpen }) {
  return (
    <svg className={`package-box${isOpen ? " is-open" : ""}`} viewBox="0 0 480 390" aria-hidden="true">
      <ellipse className="package-shadow" cx="240" cy="368" rx="196" ry="14" />

      <g className="package-inside">
        <path className="package-flap-back" d="M110 134h260l16-52H94z" />
        <path className="package-hollow" d="M70 194h340l-40-60H110z" />
        <path className="package-flap" d="M70 194l40-60-62-26-44 58z" />
        <path className="package-flap" d="M410 194l-40-60 62-26 44 58z" />
      </g>

      <g className="package-paper">
        <path className="package-tissue-back" d="M96 200l16-84 38 30 26-62 40 54 32-70 36 66 40-48 18 62 34-28 12 80z" />
        <path className="package-heart" d="M240 176c-34-23-50-41-50-61 0-16 12-27 26-27 10 0 19 6 24 16 5-10 14-16 24-16 14 0 26 11 26 27 0 20-16 38-50 61z" />
        <path className="package-tissue" d="M80 200l22-52 40 26 34-36 34 34 32-22 34 24 36-30 32 32 32-24 22 48z" />
      </g>

      <path className="package-front" d="M70 194h340v172H70z" />

      <g className="package-lid">
        <path className="package-top" d="M70 194h340l-40-60H110z" />
        <path className="package-tape" d="M226 134h28l5 60h-38z" />
        <path className="package-tape" d="M221 194h38v34h-38z" />
      </g>

      <g className="package-label">
        <rect x="104" y="246" width="176" height="96" rx="5" />
        <text x="118" y="269">Tu nombre</text>
        <text x="118" y="292">Tu dirección</text>
        <text x="118" y="315">Tu teléfono</text>
        <path d="M118 328h70M222 260v68M229 260v68M233 260v68M241 260v68M246 260v68M254 260v68M258 260v68M266 260v68" />
      </g>
    </svg>
  );
}

// Muestra el paquete como lo ve el resto y como lo ve quien compra.
export default function DiscreetPackage() {
  const [view, setView] = useState("outside");
  const { title, points } = views[view];

  return (
    <section className="package-stage" data-reveal aria-labelledby="package-title">
      <div className="package-copy" data-reveal="left">
        <div className="package-switch" role="group" aria-label="Ver el paquete">
          {Object.entries(views).map(([id, { label }]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        <div aria-live="polite">
          <h2 id="package-title">{title}</h2>
          <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
        </div>
      </div>
      <div className="package-art" data-reveal="right"><Box isOpen={view === "inside"} /></div>
    </section>
  );
}
