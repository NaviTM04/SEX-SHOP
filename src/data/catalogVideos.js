import paraEllaVideo from "../assets/cat-para-ella.mp4";
import paraEllaPoster from "../assets/cat-para-ella.webp";
import paraElVideo from "../assets/cat-para-el.mp4";
import paraElPoster from "../assets/cat-para-el.webp";
import bdsmVideo from "../assets/cat-bdsm.mp4";
import bdsmPoster from "../assets/cat-bdsm.webp";
import bdsmMenu from "../assets/menu-bdsm.webp";
import lenceriaVideo from "../assets/cat-lenceria.mp4";
import lenceriaPoster from "../assets/cat-lenceria.webp";
import juguetesVideo from "../assets/cat-juguetes.mp4";
import juguetesPoster from "../assets/cat-juguetes.webp";
import cosmeticaVideo from "../assets/cat-cosmetica.mp4";
import cosmeticaPoster from "../assets/cat-cosmetica.webp";
import ofertasVideo from "../assets/cat-ofertas.mp4";
import ofertasPoster from "../assets/cat-ofertas.webp";

// Video del banner de cada catálogo. "tone" indica si el video es oscuro (texto
// claro) o claro (texto oscuro); "position" es la parte que no debe recortarse.
// "background" iguala el fondo del banner con el del video, y "fit" lo muestra sin recortar.
// "menuImage" reemplaza a la imagen del video en el menú Categorías cuando esa no se distingue bien.
export const catalogVideos = {
  "para-ella": { video: paraEllaVideo, poster: paraEllaPoster, tone: "dark", position: "center 45%" },
  "para-el": { video: paraElVideo, poster: paraElPoster, tone: "dark", position: "center 40%", background: "8 8 9" },
  bdsm: { video: bdsmVideo, poster: bdsmPoster, tone: "pink", position: "right center", background: "222 133 169", fit: true, menuImage: bdsmMenu },
  lenceria: { video: lenceriaVideo, poster: lenceriaPoster, tone: "dark", position: "center 40%" },
  juguetes: { video: juguetesVideo, poster: juguetesPoster, tone: "light", position: "center 50%" },
  "cosmetica-erotica": { video: cosmeticaVideo, poster: cosmeticaPoster, tone: "light", position: "center 45%" },
  ofertas: { video: ofertasVideo, poster: ofertasPoster, tone: "light", position: "right 60%" },
};
