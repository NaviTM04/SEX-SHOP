import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import { categoryScenes } from "../../data/categoryScenes";
import { useShop } from "../../context/ShopContext";
import { mergeCustomProducts } from "../../utils/catalogHelpers";

// Cantidad y precio inicial. Se omite si el catálogo muestra productos de ejemplo:
// sin inventario propio, o en cosmética, que siempre los mezcla con los reales.
function summarize(products, slug) {
  if (slug === "cosmetica-erotica") return null;
  const own = mergeCustomProducts([], products, slug);
  if (own.length === 0) return null;
  const from = Math.min(...own.map((product) => product.price));
  return `${own.length} ${own.length === 1 ? "producto" : "productos"} desde S/\u00a0${Number.isInteger(from) ? from : from.toFixed(2)}`;
}

export default function AllCategories() {
  const { customProducts } = useShop();
  const products = customProducts.filter((product) => product.is_active !== false);
  const [active, setActive] = useState(categoryScenes[0].slug);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState(null);
  const list = useRef(null);

  // Solo se reproduce el video de la categoría activa, y nunca en el celular.
  useEffect(() => {
    const stage = matchMedia("(min-width: 1001px)");
    const sync = () => {
      list.current?.querySelectorAll("video").forEach((video) => {
        if (stage.matches && !paused && video.dataset.scene === active) video.play().catch(() => {});
        else video.pause();
      });
    };
    sync();
    stage.addEventListener("change", sync);
    return () => stage.removeEventListener("change", sync);
  }, [active, paused]);

  return (
    <section className="stage" aria-labelledby="stage-title">
      <h1 id="stage-title">Todas las categorías</h1>
      <ul ref={list}>
        {categoryScenes.map(({ name, slug, image, video, position }) => {
          const summary = summarize(products, slug);
          return (
            <li key={slug} className={slug === active ? "is-active" : undefined} style={{ "--position": position }}>
              <Link to={`/${slug}`} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(slug)} onFocus={() => setActive(slug)}>
                <span className="stage-scene">
                  <img src={image} alt="" decoding="async" draggable="false" />
                  <video className={playing === slug ? "is-playing" : undefined} data-scene={slug} src={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(slug)} />
                </span>
                <span className="stage-label">
                  <strong>{name}</strong>
                  {summary && <small>{summary}</small>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button className="stage-pause" type="button" aria-label={paused ? "Reanudar video" : "Pausar video"} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </section>
  );
}
