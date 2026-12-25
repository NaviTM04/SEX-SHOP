import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Check, Heart, Info, Mail, ShoppingBag, TriangleAlert, UserRound, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { getProductImages } from "../utils/productImages";
import "./Notice.css";

const EDGE = 12;
const TOPIC_BY_PATH = { "/mi-cuenta": "account", "/carrito": "cart", "/checkout": "cart", "/favoritos": "favorites" };
const TOPIC_ICONS = { cart: ShoppingBag, favorites: Heart, account: UserRound };

// Los mensajes largos, los errores y los que se pueden deshacer duran más.
const readingTime = ({ title = "", message = "", type, undo }) =>
  Math.max(type === "error" || undo ? 7000 : 4500, 2500 + `${title} ${message}`.length * 60);

const isShown = (element) => {
  const rect = element?.getBoundingClientRect();
  return Boolean(rect?.width) && rect.bottom > 0 && rect.top < window.innerHeight && getComputedStyle(element).visibility !== "hidden";
};

// El globo sale del icono al que se refiere: arriba en computadora, abajo en celular.
function findPlace(topic) {
  const { clientWidth, clientHeight } = document.documentElement;
  const nav = document.querySelector(".mobile-bottom-nav");
  const inNav = isShown(nav);
  const scope = inNav ? ".mobile-bottom-nav" : ".header-actions";
  const anchor = topic && document.querySelector(`${scope} [data-notice="${topic}"]`);
  const hasAnchor = isShown(anchor);
  const width = Math.min(inNav ? 420 : 340, clientWidth - EDGE * 2);

  if (!inNav && !hasAnchor) return { style: { right: 24, bottom: 24, width } };

  const icon = hasAnchor ? (anchor.querySelector("svg") || anchor).getBoundingClientRect() : null;
  const center = icon ? icon.left + icon.width / 2 : clientWidth / 2;
  const left = Math.min(Math.max(center - width / 2, EDGE), clientWidth - width - EDGE);
  const style = { left, width, "--tail": `${center - left}px` };

  if (!inNav) return { anchor, side: "top", style: { ...style, top: icon.bottom + 20 } };

  // En la ficha y el carrito hay una barra de compra fija: el globo va encima, sin tapar el botón.
  const bar = [...document.querySelectorAll(".pd-buy-bar, .cart-bar")].find((item) => getComputedStyle(item).position === "fixed" && isShown(item));
  const base = Math.min(nav.getBoundingClientRect().top, bar?.getBoundingClientRect().top ?? Infinity);
  return { anchor: hasAnchor ? anchor : null, side: hasAnchor && !bar ? "bottom" : undefined, style: { ...style, bottom: clientHeight - base + 14 } };
}

function Bubble({ notice, topic, pathname }) {
  const { removeToast, openCartDrawer, openFavoritesDrawer, favoritesDrawerOpen } = useShop();
  const [place, setPlace] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const { id, title, message, type, product, undo, icon } = notice;
  const time = notice.duration ?? readingTime(notice);

  useLayoutEffect(() => {
    const update = () => setPlace(findPlace(topic));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [topic, pathname]);

  const anchor = place?.anchor;
  useEffect(() => {
    if (!anchor) return undefined;
    anchor.setAttribute("data-lit", "");
    return () => anchor.removeAttribute("data-lit");
  }, [anchor]);

  useEffect(() => {
    if (isPaused || time <= 0) return undefined;
    const timer = window.setTimeout(() => removeToast(id), time);
    return () => window.clearTimeout(timer);
    // removeToast cambia en cada render del contexto: no debe reiniciar la cuenta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isPaused, time]);

  const photo = product && !photoFailed ? getProductImages(product)[0] : null;
  const Icon = type === "error" ? TriangleAlert : icon === "mail" ? Mail : type === "success" ? Check : TOPIC_ICONS[topic] || Info;
  const opensDrawer = {
    cart: pathname !== "/carrito" && ["Ver carrito", openCartDrawer],
    favorite: pathname !== "/favoritos" && ["Ver favoritos", openFavoritesDrawer],
  }[type];
  const run = (action) => { removeToast(id); action(); };

  return (
    <div
      className={`notice${type === "error" ? " is-error" : ""}${favoritesDrawerOpen ? " is-beside-drawer" : ""}`}
      data-side={place?.side}
      style={place?.style ?? { visibility: "hidden" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="notice-row">
        {photo
          ? <span className="notice-photo"><img src={photo} alt="" onError={() => setPhotoFailed(true)} /></span>
          : <span className="notice-icon" aria-hidden="true"><Icon size={22} /></span>}
        <div>
          <strong>{title}</strong>
          {message && <p>{message}</p>}
          {undo && <button type="button" className="notice-undo" onClick={() => run(undo)}>Deshacer</button>}
        </div>
      </div>
      {opensDrawer && <button type="button" className="notice-view" onClick={() => run(opensDrawer[1])}>{opensDrawer[0]}</button>}
      <button type="button" className="notice-close" aria-label="Cerrar aviso" onClick={() => removeToast(id)}><X size={20} /></button>
    </div>
  );
}

// Aviso emergente. Solo se ve el más reciente; los errores se anuncian de inmediato.
export default function Notice() {
  const { toasts } = useShop();
  const { pathname } = useLocation();
  const notice = toasts[toasts.length - 1];
  const isError = notice?.type === "error";
  const topic = notice && (notice.topic || (notice.type === "cart" ? "cart" : notice.type.startsWith("favorite") ? "favorites" : TOPIC_BY_PATH[pathname]));
  const bubble = notice && <Bubble key={notice.id} notice={notice} topic={topic} pathname={pathname} />;

  return (
    <>
      <div aria-live="polite" aria-atomic="true">{!isError && bubble}</div>
      <div aria-live="assertive" aria-atomic="true">{isError && bubble}</div>
    </>
  );
}
