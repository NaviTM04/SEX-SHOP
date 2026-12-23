import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import LoopVideo from "../../components/LoopVideo";
import SilkWaves from "../../components/SilkWaves";
import SnakeApple from "../../components/SnakeApple";
import silkMobile from "../../assets/loading-silk-mobile.jpg";
import silkDesktop from "../../assets/loading-silk.jpg";
import laceVideo from "../../assets/hero-encaje.mp4";
import lacePoster from "../../assets/hero-encaje.webp";
import "./AboutStore.css";

const LINES = [
  "Aquí nadie te pregunta para qué es.",
  "Ni para quién.",
  "Mirar, comparar y dudar también es parte del placer.",
  "Tu única tarea es elegir lo que se siente bien para ti.",
  "De la discreción nos encargamos nosotros.",
];

// Cada frase se pinta de izquierda a derecha según avanza la lectura.
function Manifesto() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const lines = [...ref.current.children];
    const paint = () => {
      const height = window.innerHeight;
      lines.forEach((line) => {
        const read = (height * .86 - line.getBoundingClientRect().top) / (height * .4);
        line.style.setProperty("--read", `${Math.min(1, Math.max(0, read)) * 100}%`);
      });
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <section className="about-lines" ref={ref}>
      {LINES.map((line) => <p key={line}><span>{line}</span></p>)}
    </section>
  );
}

function PlainBox() {
  return (
    <svg className="about-box" viewBox="0 0 420 300" aria-hidden="true">
      <ellipse cx="212" cy="276" rx="176" ry="16" className="about-box-shadow" />
      <path className="about-box-side" d="M300 92 376 58v150l-76 62z" />
      <path className="about-box-top" d="M44 92 128 58h248l-76 34z" />
      <path className="about-box-front" d="M44 92h256v178H44z" />
      <path className="about-box-tape" d="M154 92 232 58h34l-78 34v52h-34z" />
      <g className="about-box-label">
        <rect x="66" y="180" width="118" height="68" rx="5" />
        <path d="M80 200h62M80 214h84M80 228h48" />
      </g>
    </svg>
  );
}

function Promises() {
  return (
    <section className="about-promises">
      <h2>Lo que puedes esperar de nosotros</h2>
      <div className="about-scenes">
        <Link className="about-scene about-scene--box" to="/envios-discretos">
          <PlainBox />
          <div>
            <h3>Desde fuera, es solo una caja</h3>
            <p>Tu pedido va cerrado y sin logos. Nada en el paquete dice qué hay dentro.</p>
            <span>Ver cómo llega <ArrowRight size={18} /></span>
          </div>
        </Link>

        <Link className="about-scene about-scene--data" to="/privacidad-y-seguridad">
          <div className="about-ticket" aria-hidden="true">
            <b>Tu compra</b>
            <i /><i /><i />
          </div>
          <div>
            <h3>Lo que compras queda contigo</h3>
            <p>Te contamos con claridad qué datos usamos y para qué.</p>
            <span>Leer la política <ArrowRight size={18} /></span>
          </div>
        </Link>

        <Link className="about-scene about-scene--chat" to="/preguntas-frecuentes">
          <div className="about-chat" aria-hidden="true">
            <p>Es mi primera vez, ¿por dónde empiezo?</p>
            <p>Por lo que te dé curiosidad. Lo vemos juntos.</p>
          </div>
          <div>
            <h3>Pregunta lo que sea</h3>
            <p>Te ayudamos a elegir, sin juicios ni prisa.</p>
            <span>Resolver dudas <ArrowRight size={18} /></span>
          </div>
        </Link>
      </div>
    </section>
  );
}

export default function AboutStore() {
  return (
    <div className="about">
      <section className="about-hero">
        <SilkWaves mobile={silkMobile} desktop={silkDesktop} />
        <SnakeApple className="about-snake" />
        <h1>El placer no necesita explicaciones</h1>
      </section>
      <Manifesto />
      <section className="about-film">
        <LoopVideo className="about-video" video={laceVideo} poster={lacePoster} position="center" />
        <div>
          <h2>Eso es tener osadía</h2>
          <Link to="/categorias">Ver el catálogo</Link>
        </div>
      </section>
      <Promises />
    </div>
  );
}
