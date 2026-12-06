import { Link } from "react-router-dom";

const questions = [
  { title: "¿Cómo se calcula el envío?", answer: "El costo depende de tu ubicación. Las compras desde S/ 150 califican para envío gratis.", to: "/envios-discretos", link: "Ver información de envío" },
  { title: "¿Cómo protegen mi privacidad?", answer: "Puedes consultar cómo se usan tus datos y cómo solicitar cambios.", to: "/privacidad-y-seguridad", link: "Ver privacidad y seguridad" },
  { title: "¿Dónde veo los métodos de pago?", answer: "En el checkout se muestran las opciones disponibles para tu pedido.", to: "/metodos-de-pago", link: "Ver información de pago" },
];

export default function HelpFaq() {
  return (
    <div className="shipping-page">
      <section className="shipping-hero"><h1>Preguntas frecuentes</h1><p>Información sobre envíos, privacidad y pagos.</p></section>
      <section className="shipping-details" aria-label="Preguntas sobre tu compra">
        {questions.map(({ title, answer, to, link }) => (
          <article className="shipping-detail-card" key={to}><h2>{title}</h2><p>{answer}</p><Link className="store-faq-link" to={to}>{link} →</Link></article>
        ))}
      </section>
    </div>
  );
}
