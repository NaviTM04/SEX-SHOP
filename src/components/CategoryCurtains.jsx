import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { categoryScenes } from "../data/categoryScenes";

function Curtain({ name, slug, focus, mobileFocus = focus, video, image, open, onOpen }) {
  const [playing, setPlaying] = useState(false);

  // Solo con ratón o teclado: en el celular no se descarga ningún video.
  const start = (event) => {
    onOpen();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.currentTarget.querySelector("video").play().catch(() => {});
  };
  const stop = (event) => {
    event.currentTarget.querySelector("video").pause();
    setPlaying(false);
  };

  return (
    <li className={open ? "is-open" : undefined} style={{ "--focus": focus, "--mobile-focus": mobileFocus }}>
      <Link
        to={`/${slug}`}
        onPointerEnter={(event) => event.pointerType === "mouse" && start(event)}
        onPointerLeave={(event) => event.pointerType === "mouse" && stop(event)}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && start(event)}
        onBlur={stop}
      >
        <img src={image} alt="" loading="lazy" decoding="async" draggable="false" />
        <video className={playing ? "is-playing" : undefined} src={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} />
        <span className="curtain-name">{name}</span>
      </Link>
    </li>
  );
}

export default function CategoryCurtains() {
  const [openSlug, setOpenSlug] = useState(categoryScenes[0].slug);

  return (
    <section className="curtains" id="categorias" aria-labelledby="curtains-title">
      <div className="store-section-heading">
        <h2 id="curtains-title">Categorías</h2>
        <Link to="/categorias">Ver todas <ArrowRight size={17} /></Link>
      </div>
      <ul>
        {categoryScenes.map((curtain) => (
          <Curtain key={curtain.slug} {...curtain} open={openSlug === curtain.slug} onOpen={() => setOpenSlug(curtain.slug)} />
        ))}
      </ul>
    </section>
  );
}
