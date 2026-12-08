import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

const questions = [
  {
    question: "¿Hacen envíos discretos?",
    answer: "Sí. Preparamos los pedidos con empaque reservado y sin identificar el contenido. La coordinación de la entrega se realiza con discreción.",
    link: "/envios-discretos",
    linkLabel: "Conoce cómo cuidamos tu privacidad",
  },
  {
    question: "¿A qué lugares realizan envíos?",
    answer: "Realizamos envíos dentro de las zonas disponibles en Lima. La cobertura, el costo y el plazo estimado se confirman al coordinar tu pedido.",
    link: "/envios-discretos",
    linkLabel: "Más información sobre envíos",
  },
  {
    question: "¿Cuándo obtengo envío gratis?",
    answer: "Las compras desde S/ 150 califican para envío gratis, sujeto a la cobertura disponible. El costo final se confirma antes de completar la compra.",
    link: "/envios-discretos",
    linkLabel: "Ver detalles del servicio",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer: "Puedes elegir entre tarjeta, Yape o Plin cuando estas opciones estén disponibles para tu pedido. Las alternativas se muestran durante el proceso de compra.",
    link: "/metodos-de-pago",
    linkLabel: "Conoce los métodos de pago",
  },
  {
    question: "¿Cómo se protege mi información personal?",
    answer: "Usamos tus datos únicamente para atender y coordinar tu compra, de acuerdo con nuestra política de privacidad.",
    link: "/privacidad-y-seguridad",
    linkLabel: "Leer privacidad y seguridad",
  },
  {
    question: "¿Los productos son originales?",
    answer: "Cada producto cuenta con información propia en su ficha. Si necesitas confirmar una marca, material o detalle antes de comprar, escríbenos y te ayudaremos.",
    link: null,
  },
  {
    question: "¿Puedo pedir ayuda para elegir un producto?",
    answer: "Claro. Nuestro equipo puede orientarte de forma personalizada y confidencial para que encuentres una opción adecuada para ti.",
    link: "/envios-discretos#atencion-personalizada",
    linkLabel: "Contactar con atención personalizada",
  },
  {
    question: "¿Cómo puedo consultar sobre un pedido?",
    answer: "Contáctanos por WhatsApp con los datos de coordinación de tu compra. Te ayudaremos a revisar el estado y los siguientes pasos.",
    link: "/envios-discretos#atencion-personalizada",
    linkLabel: "Escribir a atención al cliente",
  },
  {
    question: "¿Los productos tienen garantía o cambios?",
    answer: "Las condiciones pueden variar según el producto y su naturaleza. Antes de comprar, consulta con nuestro equipo para conocer las condiciones aplicables a tu caso.",
    link: "/privacidad-y-seguridad",
    linkLabel: "Consultar nuestras políticas",
  },
];

export default function HelpFaq() {
  const [openQuestion, setOpenQuestion] = useState(null);

  return (
    <main className="faq-page">
      <header className="faq-header">
        <span className="faq-eyebrow">Estamos aquí para ayudarte</span>
        <h1>Preguntas frecuentes</h1>
        <p>Resolvemos las dudas más comunes sobre nuestros productos y servicios.</p>
      </header>

      <section className="faq-list" aria-label="Preguntas frecuentes">
        {questions.map(({ question, answer, link, linkLabel }, index) => {
          const isOpen = openQuestion === index;
          const answerId = `faq-answer-${index}`;

          return (
            <article className={`faq-item${isOpen ? " is-open" : ""}`} key={question}>
              <h2>
                <button
                  className="faq-question"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setOpenQuestion(isOpen ? null : index)}
                >
                  <span>{question}</span>
                  <ChevronDown aria-hidden="true" />
                </button>
              </h2>
              <div className="faq-answer" id={answerId} hidden={!isOpen}>
                <p>{answer}</p>
                {link && <Link to={link}>{linkLabel}<span aria-hidden="true"> →</span></Link>}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
