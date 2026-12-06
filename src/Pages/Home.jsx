import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, ArrowRight, Truck, ShieldCheck, LockKeyhole, Headphones, Heart, ShoppingCart, Star } from "lucide-react";
import { useShop } from "../context/ShopContext";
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
  { Icon: Truck, line1: "Envíos a", line2: "todo el Perú" },
  { Icon: ShieldCheck, line1: "Compra 100%", line2: "segura" },
  { Icon: LockKeyhole, line1: "Empaques", line2: "discretos" },
  { Icon: Headphones, line1: "Atención", line2: "personalizada" },
];
const previewProducts = [
  { id: "preview-lenceria-1", name: "Conjunto Encaje Rojo", price: 89.90, old_price: 119.90, cell: 0, category: "lenceria", preview: true },
  { id: "preview-juguetes-1", name: "Masajeador personal", price: 129.90, cell: 2, preview: true, desktopOnly: true, to: "/juguetes", tag: "Nuevo" },
  { id: "preview-lenceria-3", name: "Encaje Negro", price: 39.90, old_price: 49.90, cell: 6, preview: true, desktopOnly: true },
  { id: "preview-lenceria-4", name: "Bata de Satén Roja", price: 89.90, old_price: 119.90, cell: 7, preview: true, desktopOnly: true },
  { id: "preview-lenceria-2", name: "Body Sensual Negro", price: 74.90, old_price: 93.90, cell: 1, category: "lenceria", preview: true },
];
function ProductVisual({ cell, className = "" }) {
  return <span aria-hidden="true" className={`store-product-visual ${cell >= 6 ? "store-product-visual--desktop" : ""} ${className}`} style={{ "--cell-x": `${(cell % 3) * 50}%`, "--cell-y": cell < 3 ? "0%" : "100%" }} />;
}

export default function Home() {
  const { customProducts, addToCart, toggleFavorite, isFavorite } = useShop();
  const [activeSlide, setActiveSlide] = useState(0);
  const [email, setEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const slide = slides[activeSlide];
  const products = customProducts.length ? customProducts.slice(0, 5) : previewProducts;
  const saveNewsletter = (event) => {
    event.preventDefault();
    try {
      localStorage.setItem("osadia-newsletter-interest", JSON.stringify({ email, createdAt: new Date().toISOString() }));
      setNewsletterStatus("Tu interés quedó guardado en este dispositivo. La suscripción por correo estará disponible pronto.");
    } catch {
      setNewsletterStatus("No pudimos guardar tu solicitud. Inténtalo nuevamente.");
    }
  };
  return (
    <div className="store-home" style={{ "--store-hero": `url(${campaignImage})`, "--store-sprite": `url(${categorySprite})`, "--store-desktop-sprite": `url(${desktopSprite})` }}>
      <section className="store-hero" aria-label="Colecciones destacadas">
        <div className="store-hero-copy store-hero-copy--mobile">
          <p className="store-eyebrow">TU PLACER, SIN LÍMITES <span /></p>
          <h1>{slide.title}<em>{slide.accent}</em></h1>
          <p className="store-hero-description">{slide.description}</p>
          <Link className="store-hero-button" to={slide.to}>Ver colección <ArrowRight size={17} /></Link>
        </div>
        <div className="store-hero-copy store-hero-copy--desktop">
          <p className="store-eyebrow">DESCUBRE EL PLACER</p>
          <h1><b>{activeSlide === 0 ? "A TU" : slide.title}</b> <em>{activeSlide === 0 ? "MANERA" : slide.accent}</em></h1>
          <p className="store-hero-description">Lencería, juguetes y mucho más, con la mejor calidad<br /> y total discreción.</p>
          <Link className="store-hero-button" to={slide.to}>Comprar ahora <ArrowRight size={17} /></Link>
        </div>
        <div className="store-slide-controls" aria-label="Seleccionar colección">
          {slides.map((item, index) => <button key={item.title} type="button" aria-label={`Ver ${item.title}`} aria-pressed={index === activeSlide} className={index === activeSlide ? "is-active" : ""} onClick={() => setActiveSlide(index)} />)}
        </div>
      </section>
      <section className="store-benefits" aria-label="Ventajas de comprar con nosotros">
        {benefits.map(({ Icon, line1, line2 }, index) => <div key={line1}><Icon className="store-benefit-mobile-icon" strokeWidth={1.7} />{index === 2 && <CreditCard className="store-benefit-desktop-icon" strokeWidth={1.7} />}<p className="store-benefit-mobile">{line1}<br />{line2}</p><p className="store-benefit-desktop">{[<>Envíos rápidos<br />a todo el Perú</>, <>Compra 100% segura<br />y discreta</>, <>Aceptamos múltiples<br />medios de pago</>, <>Atención personalizada<br />siempre</>][index]}</p></div>)}
      </section>
      <section className="store-categories" id="categorias">
        <div className="store-section-heading"><h2>Categorías</h2><Link to="/buscar">Ver todas <ArrowRight size={17} /></Link></div>
        <div className="store-category-grid">{categories.map((category) => <Link to={category.to} key={category.name} className={category.desktopOnly ? "store-desktop-only" : undefined}><ProductVisual cell={category.cell} /><h3>{category.name}</h3></Link>)}<Link to="/buscar" className="store-all-categories store-desktop-only">Ver todas las categorías <ArrowRight size={15} /></Link></div>
      </section>
      <section className="store-featured">
        <div className="store-section-heading"><h2>Productos destacados</h2><span className="store-gold-line" /><Link className="store-all-products store-desktop-only" to="/buscar">Ver todos los productos <ArrowRight size={15} /></Link></div>
        <div className="store-product-grid">
          {products.map((product) => {
            const discount = product.old_price > product.price ? Math.floor((1 - product.price / product.old_price) * 100) : 0;
            const destination = product.preview ? (product.to || "/lenceria") : `/producto/${encodeURIComponent(product.id)}`;
            return <article className={`store-product-card ${product.desktopOnly ? "store-desktop-only" : ""}`} key={product.id}>
              <div className="store-product-photo">
                <Link to={destination} state={product.preview ? undefined : { product }} aria-label={`Ver ${product.name}`}>
                  {product.preview ? <ProductVisual cell={product.cell} /> : <img src={product.image} alt={product.name} loading="lazy" />}
                </Link>
                {discount > 0 && <span className="store-discount">-{discount}%</span>}{product.tag && !discount && <span className="store-discount store-tag-new">{product.tag}</span>}
                <button className="store-favorite" type="button" disabled={product.preview} title={product.preview ? "Producto de referencia" : undefined} aria-label={`${isFavorite(product.id) ? "Quitar" : "Guardar"} ${product.name} ${isFavorite(product.id) ? "de" : "en"} favoritos`} aria-pressed={isFavorite(product.id)} onClick={() => toggleFavorite(product)}><Heart fill={isFavorite(product.id) ? "currentColor" : "none"} /></button>
              </div>
              <div className="store-product-body">
                <h3><Link to={destination} state={product.preview ? undefined : { product }}>{product.name}</Link></h3>
                <div className="store-rating">{product.rating ? <><Star size={15} fill="currentColor" /><strong>{Number(product.rating).toFixed(1)}</strong>{product.reviews > 0 && <span>({product.reviews} reseñas)</span>}</> : <span>{product.preview ? "Colección de inspiración" : "Nuestra selección"}</span>}</div>
                <div className="store-price"><strong>S/ {Number(product.price).toFixed(2)}</strong>{product.old_price > product.price && <del>S/ {Number(product.old_price).toFixed(2)}</del>}</div>
                {product.preview ? <Link className="store-add" to={destination}><ShoppingCart size={18} />Ver colección</Link> : <button className="store-add" type="button" onClick={() => addToCart(product)}><ShoppingCart size={18} />Agregar al carrito</button>}
              </div>
            </article>;
          })}
        </div>
        {!customProducts.length && <p className="store-preview-note">Imágenes y precios de referencia. Consulta la disponibilidad en el catálogo.</p>}
      </section>
      <section className="store-newsletter" aria-label="Ofertas exclusivas">
        <ProductVisual cell={5} className="store-gift" />
        <div className="store-newsletter-copy"><p>Suscríbete y recibe</p><h2>ofertas exclusivas</h2><span /></div>
        <form onSubmit={saveNewsletter}><label className="store-sr-only" htmlFor="store-email">Tu correo electrónico</label><input id="store-email" type="email" autoComplete="email" placeholder="Tu correo electrónico" value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit" aria-label="Solicitar suscripción"><ArrowRight /></button></form>
        {newsletterStatus && <p className="store-newsletter-status" role="status">{newsletterStatus}</p>}
      </section>
    </div>
  );
}
