import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_TITLE = "Osadía · Bienestar Íntimo & Placer Sensorial";

const TITLES = {
  "/categorias": "Todas las categorías",
  "/para-ella": "Para Ella",
  "/para-el": "Para Él",
  "/lenceria": "Lencería",
  "/juguetes": "Juguetes",
  "/cosmetica-erotica": "Cosmética Erótica",
  "/bdsm": "BDSM",
  "/ofertas": "Ofertas",
  "/buscar": "Buscar productos",
  "/mi-cuenta": "Mi cuenta",
  "/seguir-pedido": "Seguir mi pedido",
  "/favoritos": "Favoritos",
  "/carrito": "Tu carrito",
  "/checkout": "Finaliza tu compra",
  "/preguntas-frecuentes": "Preguntas frecuentes",
  "/sobre-nosotros": "Sobre nosotros",
  "/privacidad-y-seguridad": "Política de privacidad",
  "/cookies": "Política de cookies",
  "/metodos-de-pago": "Métodos de pago",
  "/envios-discretos": "Envíos discretos",
  "/libro-de-reclamaciones": "Libro de Reclamaciones",
  "/admin": "Administración",
};

export default function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    // La ficha de producto pone su propio título con el nombre del producto.
    if (pathname.startsWith("/producto/")) return;
    if (pathname === "/") document.title = DEFAULT_TITLE;
    else document.title = `${TITLES[pathname] || "Página no encontrada"} | Osadía`;
  }, [pathname]);

  return null;
}
