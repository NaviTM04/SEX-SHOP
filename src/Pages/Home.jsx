import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, ArrowRight } from "lucide-react";
import HeroMedia from "../components/HeroMedia";
import BenefitsStrip from "../components/BenefitsStrip";
import CategoryCurtains from "../components/CategoryCurtains";
import HomePicks from "../components/HomePicks";

const slides = [
  { title: "A tu", accent: "manera", description: "Juguetes, lencería y mucho más, con total discreción.", to: "/categorias" },
  { title: "Tu momento", accent: "Sin límites", description: "Descubre nuevas formas de consentirte.", to: "/juguetes" },
  { title: "Para compartir", accent: "A tu ritmo", description: "Detalles especiales para disfrutar en pareja.", to: "/bdsm" },
];

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (paused || hovered || focused) return;
    const timer = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, paused, hovered, focused]);
  const slide = slides[activeSlide];
  return (
    <div className="store-home">
      <h1 className="store-sr-only">Osadía, tienda de bienestar íntimo</h1>
      <section onPointerEnter={e => setHovered(e.pointerType === "mouse")} onPointerLeave={() => setHovered(false)} onFocusCapture={e => setFocused(e.target.matches(":focus-visible"))} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }} className="store-hero" aria-label="Colecciones destacadas">
        <HeroMedia activeSlide={activeSlide} playing={!paused} />
        {slides.map((item, index) => (
          <div key={item.title} className="store-hero-copy store-hero-copy--mobile" inert={index !== activeSlide} style={{ visibility: index === activeSlide ? "visible" : "hidden" }}>
          <h2 className="store-hero-title">{item.title} <em>{item.accent}</em></h2>
          <p className="store-hero-description">{item.description}</p>
          <Link className="store-hero-button" to={item.to}>Ver colección <ArrowRight size={17} /></Link>
        </div>
        ))}
        <div key={slide.to} className="store-hero-copy store-hero-copy--desktop">
          <h2 className="store-hero-title"><b>{slide.title}</b> <em>{slide.accent}</em></h2>
          <p className="store-hero-description">{slide.description}</p>
          <Link className="store-hero-button" to={slide.to}>Comprar ahora <ArrowRight size={17} /></Link>
        </div>
        <div className="store-slide-controls" aria-label="Seleccionar colección">
          <button type="button" className="slide-play" aria-label={paused ? "Reanudar carrusel" : "Pausar carrusel"} onClick={() => setPaused(!paused)}>{paused ? <Play size={13} /> : <Pause size={13} />}</button>
          {slides.map((item, index) => <button key={item.title} type="button" aria-label={`Ver ${item.title}`} aria-pressed={index === activeSlide} className={index === activeSlide ? "is-active" : ""} onClick={() => setActiveSlide(index)} />)}
        </div>
      </section>
      <BenefitsStrip />
      <CategoryCurtains />
      <HomePicks />
    </div>
  );
}
