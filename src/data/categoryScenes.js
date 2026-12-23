import { catalogVideos } from "./catalogVideos";
import lingerieVideo from "../assets/hero-encaje.mp4";
import lingerieImage from "../assets/hero-encaje.webp";
import bdsmImage from "../assets/cortina-bdsm.webp";
import forHerImage from "../assets/cortina-para-ella.webp";
import forHimImage from "../assets/cortina-para-el.webp";

// Imagen y video de cada categoría para la portada y "Todas las categorías".
// "focus" (0 a 1) es la parte que se ve cuando la cortina de la portada está cerrada;
// "position" es la parte que no debe recortarse en "Todas las categorías".
// "sheetPosition" la reemplaza en el panel del celular, donde el nombre va abajo.
export const categoryScenes = [
  { name: "Lencería", slug: "lenceria", focus: .62, position: "62% 50%", video: lingerieVideo, image: lingerieImage },
  { name: "Juguetes", slug: "juguetes", focus: .28, position: "40% 45%" },
  { name: "Para Ella", slug: "para-ella", focus: .58, position: "60% 55%", image: forHerImage },
  { name: "Cosmética Erótica", slug: "cosmetica-erotica", focus: .7, position: "66% 40%" },
  { name: "BDSM", slug: "bdsm", focus: .45, position: "50% 40%", image: bdsmImage },
  { name: "Para Él", slug: "para-el", focus: .53, position: "50% 40%", image: forHimImage },
  { name: "Ofertas", slug: "ofertas", focus: 1, mobileFocus: .67, position: "80% 70%", sheetPosition: "0% 70%" },
].map((scene) => ({ image: catalogVideos[scene.slug].poster, video: catalogVideos[scene.slug].video, ...scene }));
