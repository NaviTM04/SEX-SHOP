import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { openWhatsApp } from "../../utils/whatsapp";
import "./HelpFaq.css";

const topics = [
  {
    id: "envios",
    title: "Envíos y pedidos",
    questions: [
      {
        question: "¿Hacen envíos discretos?",
        answer: "Sí. Preparamos los pedidos con empaque reservado y sin identificar el contenido. La coordinación de la entrega se realiza con discreción.",
        link: "/envios-discretos",
        linkLabel: "Conoce cómo cuidamos tu privacidad",
      },
      {
        question: "¿A qué lugares realizan envíos?",
        answer: "Realizamos envíos a todo el Perú. El costo y el plazo estimado se confirman según el destino antes de completar tu compra.",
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
        question: "¿Cómo puedo consultar sobre un pedido?",
        answer: "Míralo en «Seguir mi pedido» con el correo de tu compra y tu código. Si perdiste el código, sirve el número de operación que te envió Mercado Pago. También puedes entrar con Google usando el mismo correo.",
        link: "/seguir-pedido",
        linkLabel: "Seguir mi pedido",
      },
    ],
  },
  {
    id: "pago",
    title: "Pago y privacidad",
    questions: [
      {
        question: "¿Qué métodos de pago aceptan?",
        answer: "Pagas de forma segura mediante Mercado Pago con tarjeta de crédito, débito o Yape. Las opciones disponibles aparecen al confirmar tu pedido.",
        link: "/metodos-de-pago",
        linkLabel: "Conoce los métodos de pago",
      },
      {
        question: "¿Cómo se protege mi información personal?",
        answer: "Usamos tus datos únicamente para atender y coordinar tu compra, de acuerdo con nuestra política de privacidad.",
        link: "/privacidad-y-seguridad",
        linkLabel: "Leer privacidad y seguridad",
      },
    ],
  },
  {
    id: "productos",
    title: "Productos",
    questions: [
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
        question: "¿Los productos tienen garantía o cambios?",
        answer: "Las condiciones pueden variar según el producto y su naturaleza. Antes de comprar, consulta con nuestro equipo para conocer las condiciones aplicables a tu caso.",
        link: "/privacidad-y-seguridad",
        linkLabel: "Consultar nuestras políticas",
      },
    ],
  },
];

export default function HelpFaq() {
  const [openQuestions, setOpenQuestions] = useState([topics[0].questions[0].question]);
  const [activeTopic, setActiveTopic] = useState(topics[0].id);
  const sections = useRef({});

  const toggleQuestion = (topicId, question) => {
    setActiveTopic(topicId);
    setOpenQuestions((open) =>
      open.includes(question) ? open.filter((item) => item !== question) : [...open, question]
    );
  };

  // Elegir un tema lleva a él y muestra su primera respuesta.
  const goToTopic = (topic) => {
    const first = topic.questions[0].question;
    setActiveTopic(topic.id);
    setOpenQuestions((open) => (open.includes(first) ? open : [...open, first]));
    sections.current[topic.id]?.scrollIntoView();
  };

  return (
    <div className="help">
      <header className="help-head">
        <h1>Preguntas frecuentes</h1>
        <div className="help-topics" role="group" aria-label="Temas">
          {topics.map((topic) => (
            <button
              type="button"
              key={topic.id}
              aria-current={activeTopic === topic.id ? "true" : undefined}
              onClick={() => goToTopic(topic)}
            >
              {topic.title}
            </button>
          ))}
        </div>
      </header>

      <div className="help-list">
        {topics.map((topic) => (
          <section
            key={topic.id}
            aria-labelledby={`help-${topic.id}`}
            ref={(element) => { sections.current[topic.id] = element; }}
          >
            <h2 id={`help-${topic.id}`}>{topic.title}</h2>
            {topic.questions.map(({ question, answer, link, linkLabel }, index) => {
              const isOpen = openQuestions.includes(question);
              const answerId = `help-${topic.id}-${index}`;
              return (
                <div className={isOpen ? "help-item is-open" : "help-item"} key={question}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => toggleQuestion(topic.id, question)}
                    >
                      {question}
                      <span className="help-sign" aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="help-answer" id={answerId}>
                    <div>
                      <p>{answer}</p>
                      {link && <Link to={link}>{linkLabel}</Link>}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      <div className="help-contact">
        <p>¿No encontraste tu respuesta?</p>
        <button type="button" onClick={openWhatsApp}>Escríbenos</button>
      </div>
    </div>
  );
}
