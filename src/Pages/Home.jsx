import { catalogIndex } from "../data/catalogProducts";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, CreditCard, ArrowRight, Truck, ShieldCheck, LockKeyhole, Headphones, Heart, ShoppingCart, Star } from "lucide-react";
import { useShop } from "../context/ShopContext";
import ProductPhotoCarousel from "../components/ProductPhotoCarousel";
import { openWhatsApp } from "../utils/whatsapp";
import campaignImage from "../assets/home-lingerie-hero.png";
import categorySprite from "../assets/home-product-sprite.png";
import desktopSprite from "../assets/home-desktop-products.png";

const slides = [
  { title: "Lencería", accent: "A tu manera", description: "Descubre nuestra colección de lencería y más.", to: "/lenceria" },
  { title: "Tu momento", accent: "Sin límites", description: "Descubre nuevas formas de consentirte.", to: "/juguetes" },
  { title: "Para compartir", accent: "A tu ritmo", description: "Detalles especiales para disfrutar en pareja.", to: "/para-ella" },
];
const categories = [
  { name: "Lencería", to: "/lenceria", cell: 0 },
  { name: "Juguetes", to: "/juguetes", cell: 2 },
  { name: "Ropa íntima", to: "/lenceria", cell: 1 },
  { name: "Cosmética Erótica", to: "/cosmetica-erotica", cell: 8, desktopOnly: true },
  { name: "BDSM", to: "/bdsm", cell: 3 },
  { name: "Para parejas", to: "/para-ella", cell: 4 },
  { name: "Ofertas", to: "/ofertas", cell: 5, desktopOnly: true },
];
const benefits = [
  { Icon: Truck, line1: "Envío gratis", line2: "a partir de S/ 150" },
  { Icon: ShieldCheck, line1: "Compra 100%", line2: "segura" },
  { Icon: LockKeyhole, line1: "Empaques", line2: "discretos" },
  { Icon: Headphones, line1: "Atención", line2: "personalizada" },
];
const featuredIds = ["lenceria-ref-1", "lenceria-ref-2", "juguetes-ref-2", "bdsm-ref-3", "para-ella-ref-4"];
const promoIds = ["ofertas-ref-1", "ofertas-ref-2", "ofertas-ref-3", "ofertas-ref-4"];
const findCatalogProducts = (ids) => ids.map((id) => catalogIndex.find((product) => product.id === id)).filter(Boolean);
const isDiscounted = (product) => Number(product.old_price) > Number(product.price);

const trustBannerItems = [
  { Icon: Truck, label: "Envíos seguros a todo el Perú", to: "/envios-discretos" },
  { Icon: ShieldCheck, label: "Compra 100% segura y discreta", to: "/privacidad-y-seguridad" },
  { Icon: CreditCard, label: "Múltiples medios de pago", to: "/metodos-de-pago" },
  { Icon: Headphones, label: "Atención personalizada", action: openWhatsApp },
];
function ProductVisual({ cell, className = "" }) {
  return <span aria-hidden="true" className={`store-product-visual ${cell >= 6 ? "store-product-visual--desktop" : ""} ${className}`} style={{ "--cell-x": `${(cell % 3) * 50}%`, "--cell-y": cell < 3 ? "0%" : "100%" }} />;
}

export default function Home() {
  const { customProducts, addToCart, toggleFavorite, isFavorite } = useShop();
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [progress, setProgress] = useState(0);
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
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, paused, hovered, focused]);
  const slide = slides[activeSlide];
  const inventory = customProducts.filter((product) => product.is_active !== false);
  const products = inventory.length ? inventory.slice(0, 5) : findCatalogProducts(featuredIds);
  const promoProducts = inventory.length ? inventory.filter(isDiscounted).slice(0, 4) : findCatalogProducts(promoIds);
  return (
    <div className="store-home" style={{ "--store-hero": `url(${campaignImage})`, "--store-sprite": `url(${categorySprite})`, "--store-desktop-sprite": `url(${desktopSprite})` }}>
      <section onPointerEnter={e => setHovered(e.pointerType === "mouse")} onPointerLeave={() => setHovered(false)} onFocusCapture={e => setFocused(e.target.matches(":focus-visible"))} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }} className="store-hero" aria-label="Colecciones destacadas">
        {slides.map((item, index) => (
          <div key={item.title} className="store-hero-copy store-hero-copy--mobile" inert={index !== activeSlide} style={{ visibility: index === activeSlide ? "visible" : "hidden" }}>
          <p className="store-eyebrow">TU PLACER, SIN LÍMITES <span /></p>
          <h1>{item.title}<em>{item.accent}</em></h1>
          <p className="store-hero-description">{item.description}</p>
          <Link className="store-hero-button" to={item.to}>Ver colección <ArrowRight size={17} /></Link>
        </div>
        ))}
        <div key={slide.to} className="store-hero-copy store-hero-copy--desktop">
          <p className="store-eyebrow">DESCUBRE EL PLACER</p>
          <h1><b>{activeSlide === 0 ? "A TU" : slide.title}</b> <em>{activeSlide === 0 ? "MANERA" : slide.accent}</em></h1>
          <p className="store-hero-description">{activeSlide === 0 ? <>Lencería, juguetes y mucho más, con la mejor calidad<br /> y total discreción.</> : slide.description}</p>
          <Link className="store-hero-button" to={slide.to}>Comprar ahora <ArrowRight size={17} /></Link>
        </div>
        <div className="store-slide-controls" aria-label="Seleccionar colección">
          <button type="button" className="slide-play" aria-label={paused ? "Reanudar carrusel" : "Pausar carrusel"} onClick={() => setPaused(!paused)}>{paused ? <Play size={13} /> : <Pause size={13} />}</button>
          {slides.map((item, index) => <button key={item.title} type="button" aria-label={`Ver ${item.title}`} aria-pressed={index === activeSlide} className={index === activeSlide ? "is-active" : ""} onClick={() => setActiveSlide(index)} />)}
        </div>
      </section>
      <section className="store-benefits" aria-label="Ventajas de comprar con nosotros">
        {benefits.map(({ Icon, line1, line2 }, index) => <div key={line1}><Icon className="store-benefit-mobile-icon" strokeWidth={1.7} />{index === 2 && <CreditCard className="store-benefit-desktop-icon" strokeWidth={1.7} />}<p className="store-benefit-mobile">{line1}<br />{line2}</p><p className="store-benefit-desktop">{[<>Envío gratis<br />a partir de S/ 150</>, <>Compra 100% segura<br />y discreta</>, <>Aceptamos múltiples<br />medios de pago</>, <>Atención personalizada<br />siempre</>][index]}</p></div>)}
      </section>
      <CategorySection />
      <section className="store-featured">
        <div className="store-section-heading"><h2>Productos destacados</h2><span className="store-gold-line" /></div>
        <div className="store-product-grid">
          {products.map((product) => {
            const discount = product.old_price > product.price ? Math.floor((1 - product.price / product.old_price) * 100) : 0;
            const destination = `/producto/${encodeURIComponent(product.id)}`;
            return <article className={`store-product-card ${product.desktopOnly ? "store-desktop-only" : ""}`} key={product.id}>
              <ProductPhotoCarousel
                product={product}
                className="store-product-photo"
                fallback={<ProductVisual cell={product.cell} />}
                renderImage={(image) => (
                  <Link className="product-photo-link" to={destination} state={{ product }} aria-label={`Ver ${product.name}`}>
                    {image}
                  </Link>
                )}
              >
                {discount > 0 && <span className="store-discount">-{discount}%</span>}{product.tag && !discount && <span className="store-discount store-tag-new">{product.tag}</span>}
                <button className="store-favorite" type="button" aria-label={`${isFavorite(product.id) ? "Quitar" : "Guardar"} ${product.name} ${isFavorite(product.id) ? "de" : "en"} favoritos`} aria-pressed={isFavorite(product.id)} onClick={() => toggleFavorite(product)}><Heart fill={isFavorite(product.id) ? "currentColor" : "none"} /></button>
              </ProductPhotoCarousel>
              <div className="store-product-body">
                <h3><Link to={destination} state={{ product }}>{product.name}</Link></h3>
                <div className="store-rating">{product.rating ? <><Star size={15} fill="currentColor" /><strong>{Number(product.rating).toFixed(1)}</strong>{product.reviews > 0 && <span>({product.reviews} reseñas)</span>}</> : <span>{product.preview ? "Colección de inspiración" : "Nuestra selección"}</span>}</div>
                <div className="store-price"><strong>S/ {Number(product.price).toFixed(2)}</strong>{product.old_price > product.price && <del>S/ {Number(product.old_price).toFixed(2)}</del>}</div>
                {(product.preview || product.sizes?.length) ? <Link className="store-add" to={destination}>Ver producto <ArrowRight size={16} /></Link> : <button className="store-add" type="button" onClick={() => addToCart(product)}><ShoppingCart size={18} />Agregar al carrito</button>}
              </div>
            </article>;
          })}
        </div>
        {!inventory.length && <p className="store-preview-note">Imágenes y precios de referencia. Consulta la disponibilidad en el catálogo.</p>}
      </section>
      {promoProducts.length > 0 && <section className="store-promos" aria-labelledby="store-promos-title">
        <div className="store-promos-intro">
          <p className="store-promos-eyebrow">PROMOCIONES <span aria-hidden="true" /></p>
          <h2 id="store-promos-title">Aprovecha nuestras <span>mejores ofertas</span></h2>
          <p className="store-promos-subtitle">Cuida tu privacidad, disfruta sin límites.</p>
          <Link className="store-promos-cta" to="/ofertas">Ver todas las ofertas <ArrowRight size={15} /></Link>
        </div>
        <div className="store-promos-grid" onScroll={({currentTarget: row}) => setProgress(row.scrollLeft / Math.max(1, row.scrollWidth - row.clientWidth))}>
          {promoProducts.map((product) => {
            const discount = product.discountPct || (product.old_price > product.price ? Math.round((1 - product.price / product.old_price) * 100) : 0);
            const destination = `/producto/${encodeURIComponent(product.id)}`;
            return (
              <article className="store-promo-card" key={product.id}>
                <ProductPhotoCarousel
                  product={product}
                  className="store-promo-photo"
                  fallback={<ProductVisual cell={product.cell} />}
                  renderImage={(image) => (
                    <Link className="product-photo-link" to={destination} state={{ product }} aria-label={`Ver ${product.name}`}>
                      {image}
                    </Link>
                  )}
                >
                  {discount > 0 && <span className="store-promo-badge">-{discount}%</span>}
                  <button
                    className="store-favorite"
                    type="button"
                    aria-label={`${isFavorite(product.id) ? "Quitar" : "Guardar"} ${product.name} ${isFavorite(product.id) ? "de" : "en"} favoritos`}
                    aria-pressed={isFavorite(product.id)}
                    onClick={() => toggleFavorite(product)}
                  >
                    <Heart fill={isFavorite(product.id) ? "currentColor" : "none"} />
                  </button>
                </ProductPhotoCarousel>
                <div className="store-promo-body">
                  <h3><Link to={destination} state={{ product }}>{product.name}</Link></h3>
                  <div className="store-promo-price">
                    <strong>S/ {Number(product.price).toFixed(2)}</strong>
                    {product.old_price > product.price && <del>S/ {Number(product.old_price).toFixed(2)}</del>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      {promoProducts.length > 1 && <div className="promo-scroll-line" aria-hidden="true"><i style={{ width: (25 + 75 * progress) + "%" }} /></div>}
      </section>}
      <section className="store-trust-banner" aria-labelledby="store-trust-banner-title">
        <div className="store-trust-inner">
          <div className="store-trust-copy">
            <span className="store-trust-lock" aria-hidden="true"><LockKeyhole size={30} strokeWidth={1.6} /></span>
            <h2 id="store-trust-banner-title">Compra con <strong>total confianza</strong></h2>
            <p>Tu privacidad es nuestra prioridad</p>
            <span className="store-trust-gold" aria-hidden="true" />
          </div>
          <div className="store-trust-items">
            {trustBannerItems.map(({ Icon, label, to, action }) => (
              action ? (
                <button key={label} type="button" className="store-trust-item" onClick={action}>
                  <Icon size={28} strokeWidth={1.6} />
                  <span>{label}</span>
                </button>
              ) : (
                <Link key={label} to={to} className="store-trust-item">
                  <Icon size={28} strokeWidth={1.6} />
                  <span>{label}</span>
                </Link>
              )
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function CategorySection({ expanded = false }) {
  const grid = useRef(null);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("categories-visible");
        observer.disconnect();
      }
    });
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section className={expanded ? "store-categories store-categories--all" : "store-categories"} id="categorias">
      <div className="store-section-heading">
        {expanded ? <div><h1>Todas las categorías</h1><p>Elige una colección para explorar sus productos.</p></div> : <>
          <h2>Categorías</h2>
          <Link className="store-categories-mobile-link" to="/lenceria">Ver todas <ArrowRight size={17} /></Link>
        </>}
      </div>
      <div ref={grid} className="store-category-grid">
        {categories.map((category, index) => (
          <Link style={{ animationDelay: (index * 40) + "ms" }} to={category.to} key={category.name} className={!expanded && category.desktopOnly ? "store-desktop-only" : undefined}>
            <ProductVisual cell={category.cell} />
            <h3>{category.name}{expanded && <ArrowRight size={17} aria-hidden="true" />}</h3>
          </Link>
        ))}
        {!expanded && <Link className="store-all-categories" to="/categorias">Ver todas las categorías <ArrowRight size={15} /></Link>}
      </div>
    </section>
  );
}

export function CategoriesPage() {
  return <div className="store-home store-category-directory" style={{ "--store-sprite": `url(${categorySprite})`, "--store-desktop-sprite": `url(${desktopSprite})` }}><CategorySection expanded /></div>;
}
