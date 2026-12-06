import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Headphones,
  Heart,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { getProductDescription, getProductFeatures, getProductFromSession } from "../../utils/productDetails";
import { catalogIndex } from "../../data/catalogProducts";
import heroImage from "../../assets/home-lingerie-hero.png";
import categorySprite from "../../assets/home-product-sprite.png";
import desktopSprite from "../../assets/home-desktop-products.png";
import "../../ProductStorefront.css";

const catalogLinks = {
  bdsm: { label: "BDSM", path: "/bdsm" },
  cosmetica: { label: "Cosmética Erótica", path: "/cosmetica-erotica" },
  juguetes: { label: "Juguetes", path: "/juguetes" },
  lenceria: { label: "Lencería", path: "/lenceria" },
  ofertas: { label: "Ofertas", path: "/ofertas" },
  "para-el": { label: "Para Él", path: "/para-el" },
  "para-ella": { label: "Para Ella", path: "/para-ella" },
};

const COLOR_MAP = {
  rojo: { label: "Rojo", hex: "#cf001e" },
  negro: { label: "Negro", hex: "#141414" },
  rosa: { label: "Rosa", hex: "#f48fb1" },
  beige: { label: "Crema", hex: "#f3e5d0" },
  blanco: { label: "Blanco", hex: "#ffffff" },
};

const relatedFallback = [
  { id: "lenceria-ref-3", name: "Babydoll Encaje Rojo", price: 59.9, old_price: 74.9, rating: 4.8, reviews: 178, cell: 7, color: "rojo", type: "Babydoll", sizes: ["S", "M", "L"], discountPct: 20, preview: true },
  { id: "lenceria-ref-2", name: "Body Sensual Negro", price: 74.9, old_price: 93.9, rating: 4.7, reviews: 215, cell: 1, color: "negro", type: "Body", sizes: ["S", "M", "L", "XL"], discountPct: 15, preview: true },
  { id: "lenceria-ref-4", name: "Bata Satinada Roja", price: 69.9, old_price: 92.9, rating: 4.9, reviews: 142, cell: 6, color: "rojo", type: "Sexy", sizes: ["S", "M", "L"], discountPct: 25, preview: true },
];

function ProductThumb({ product, cellOverride }) {
  if (product.image) {
    return <img src={product.image} alt={product.name} />;
  }
  const cell = cellOverride ?? product.cell ?? 0;
  const isDesktop = cell >= 6;
  const x = `${(cell % 3) * 50}%`;
  const y = isDesktop ? "50%" : cell < 3 ? "0%" : "100%";
  return (
    <span
      aria-hidden="true"
      className={`pd-sprite ${isDesktop ? "pd-sprite--desktop" : ""}`}
      style={{ "--cell-x": x, "--cell-y": y }}
    />
  );
}

export default function ProductDetail() {
  const { productId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { customProducts } = useShop();

  const product =
    location.state?.product ||
    getProductFromSession(productId) ||
    customProducts?.find((p) => String(p.id) === String(productId)) ||
    catalogIndex.find((p) => String(p.id) === String(productId));

  if (!product) {
    return (
      <main className="product-page product-page-empty">
        <Package size={38} />
        <h1>No encontramos este producto</h1>
        <p>Vuelve al catálogo para elegir un producto y consultar sus detalles.</p>
        <button className="product-back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Volver al catálogo
        </button>
      </main>
    );
  }

  return <ProductShowcase key={productId} product={product} />;
}

function ProductShowcase({ product }) {
  const navigate = useNavigate();
  const { addToCart, openCartDrawer, toggleFavorite, isFavorite } = useShop();
  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const catalogKey = product.catalogSlug || String(product.id).split("-ref-")[0];
  const catalog = catalogLinks[catalogKey] || { label: "Lencería", path: "/lenceria" };
  const features = getProductFeatures(product);
  const price = Number(product.price || 0);
  const oldPrice = Number(product.old_price || product.oldPrice || 0);
  const discount =
    product.discountPct ||
    (oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0);
  const savings = oldPrice > price ? oldPrice - price : 0;
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : [];
  const colorInfo = COLOR_MAP[product.color?.toLowerCase()];
  const reviewsCount = product.reviews || 320;
  const sku = product.sku || `OS-${String(product.id).slice(-3).toUpperCase().padStart(3, "0")}`;

  const additionalImages = Array.isArray(product.images) ? product.images : [];
  const imageUrls = [product.image, ...additionalImages].filter((url) => typeof url === "string" && url.trim());
  const gallery = [...new Set(imageUrls)].map((image) => ({ ...product, image }));
  if (!gallery.length) gallery.push(product);
  const currentImage = gallery[activeThumb] || gallery[0];

  const handleAddToCart = () => {
    if (sizes.length && !selectedSize) {
      setSizeError(true);
      document.getElementById("pd-size-first")?.focus();
      return;
    }
    const item = { ...product, selectedSize, selectedColor: colorInfo?.label || product.color };
    addToCart(item, { quantity });
    openCartDrawer();
  };

  const relatedItems = relatedFallback.filter((item) => item.id !== product.id).slice(0, 3);

  const openRelated = (item) => {
    sessionStorage.setItem(`sexshop-product-${item.id}`, JSON.stringify(item));
    navigate(`/producto/${encodeURIComponent(item.id)}`, { state: { product: item } });
  };

  return (
    <main
      className="pd-page"
      style={{
        "--pd-hero": `url(${heroImage})`,
        "--pd-sprite": `url(${categorySprite})`,
        "--pd-desktop-sprite": `url(${desktopSprite})`,
      }}
    >
      <div className="pd-container">
        <nav className="pd-breadcrumb" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <ChevronRight size={14} />
          <Link to={catalog.path}>{catalog.label}</Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </nav>

        <section className="pd-showcase">
          <div className={gallery.length === 1 ? "pd-gallery pd-gallery--single" : "pd-gallery"}>
            {gallery.length > 1 && <div className="pd-thumbs">
              {gallery.map((entry, idx) => (
                <button
                  key={entry.image}
                  type="button"
                  className={`pd-thumb ${activeThumb === idx ? "is-active" : ""}`}
                  onClick={() => setActiveThumb(idx)}
                  aria-label={`Ver imagen ${idx + 1}`}
                  aria-pressed={activeThumb === idx}
                >
                  <ProductThumb product={entry} />
                </button>
              ))}
            </div>}
            <div className="pd-main-photo">
              <ProductThumb product={currentImage} />
              <button
                type="button"
                className={`pd-fav-circle ${isFavorite(product.id) ? "is-active" : ""}`}
                onClick={() => toggleFavorite(product)}
                aria-label={isFavorite(product.id) ? "Quitar de favoritos" : "Agregar a favoritos"}
              >
                <Heart size={20} fill={isFavorite(product.id) ? "currentColor" : "none"} />
              </button>
              {gallery.length > 1 && <button
                type="button"
                className="pd-photo-arrow"
                onClick={() => setActiveThumb((prev) => (prev + 1) % gallery.length)}
                aria-label="Siguiente imagen"
              >
                <ChevronRight size={20} />
              </button>}
            </div>
          </div>

          <div className="pd-info">
            {discount > 0 && <span className="pd-badge">-{discount}%</span>}
            <h1>{product.name}</h1>

            <div className="pd-price-block">
              <div className="pd-price-row">
                <strong>S/ {price.toFixed(2)}</strong>
                {oldPrice > price && <del>S/ {oldPrice.toFixed(2)}</del>}
              </div>
              {savings > 0 && <span className="pd-savings">Ahorra S/ {savings.toFixed(2)}</span>}
            </div>

            <div className="pd-meta-row">
              <div className="pd-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} fill="#f4a300" color="#f4a300" />
                ))}
                <strong>{Number(product.rating || 4.8).toFixed(1)}</strong>
                <span>({reviewsCount} reseñas)</span>
              </div>
              <span className="pd-sku">SKU: {sku}</span>
            </div>

            <p className="pd-tagline">
              Sensual, elegante y cómodo. Ideal para sentirte increíble.
            </p>

            {sizes.length > 0 && <div className="pd-option">
              <span className="pd-option-label" id="pd-size-label">Elige tu talla</span>
              <div className="pd-sizes" role="group" aria-labelledby="pd-size-label" aria-describedby={sizeError ? "pd-size-error" : undefined}>
                {sizes.map((size, index) => (
                  <button
                    key={size}
                    type="button"
                    className={selectedSize === size ? "is-active" : ""}
                    id={index === 0 ? "pd-size-first" : undefined}
                    aria-pressed={selectedSize === size}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && <p className="pd-size-error" id="pd-size-error" role="alert">Selecciona una talla para continuar.</p>}
            </div>}

            {colorInfo && <div className="pd-option">
              <span className="pd-option-label">
                Color: <strong>{colorInfo.label}</strong>
              </span>
              <div className="pd-color-row">
                <span className="pd-color-swatch" style={{ backgroundColor: colorInfo.hex }} />
              </div>
            </div>}

            <div className="pd-actions-row">
              <div className="pd-qty" aria-label="Cantidad">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button type="button" className="pd-add-btn" onClick={handleAddToCart}>
                <ShoppingCart size={18} />
                Agregar al carrito
              </button>
            </div>

            <button
              type="button"
              className={`pd-fav-btn ${isFavorite(product.id) ? "is-active" : ""}`}
              onClick={() => toggleFavorite(product)}
            >
              <Heart size={18} fill={isFavorite(product.id) ? "currentColor" : "none"} />
              {isFavorite(product.id) ? "Guardado en favoritos" : "Agregar a favoritos"}
            </button>
          </div>
        </section>

        <section className="pd-trust-strip" aria-label="Beneficios de compra">
          <div>
            <Truck size={24} strokeWidth={1.6} />
            <span>Envíos a todo el Perú<br />(2-5 días hábiles)</span>
          </div>
          <div>
            <ShieldCheck size={24} strokeWidth={1.6} />
            <span>Compra 100% segura<br />y discreta</span>
          </div>
          <div>
            <Package size={24} strokeWidth={1.6} />
            <span>Empaque discreto<br />y sin logos</span>
          </div>
          <div>
            <Headphones size={24} strokeWidth={1.6} />
            <span>Atención personalizada</span>
          </div>
        </section>

        <section className="pd-lower-grid">
          <div className="pd-tabs-area">
            <div className="pd-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "description"}
                className={activeTab === "description" ? "is-active" : ""}
                onClick={() => setActiveTab("description")}
              >
                Descripción
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "specs"}
                className={activeTab === "specs" ? "is-active" : ""}
                onClick={() => setActiveTab("specs")}
              >
                Especificaciones
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "reviews"}
                className={activeTab === "reviews" ? "is-active" : ""}
                onClick={() => setActiveTab("reviews")}
              >
                Opiniones ({reviewsCount})
              </button>
            </div>

            <div className="pd-tab-panel">
              {activeTab === "description" && (
                <>
                  <p>{getProductDescription(product)}</p>
                  <ul className="pd-checklist">
                    <li><CheckCircle2 size={16} /> Encaje de alta calidad</li>
                    <li><CheckCircle2 size={16} /> Ajuste cómodo</li>
                    <li><CheckCircle2 size={16} /> Disponible en varias tallas</li>
                  </ul>
                </>
              )}

              {activeTab === "specs" && (
                <ul className="pd-specs-list">
                  {features.map((feat) => (
                    <li key={feat.label}>
                      <span>{feat.label}</span>
                      <strong>{feat.value}</strong>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "reviews" && (
                <div className="pd-reviews-box">
                  <p>
                    <strong>{Number(product.rating || 4.8).toFixed(1)} de 5.0</strong> basado en {reviewsCount} compras verificadas.
                  </p>
                  <p>“Excelente calidad, empaque totalmente discreto y envío rápido.”</p>
                </div>
              )}
            </div>
          </div>

          <div className="pd-related-area">
            <div className="pd-related-header">
              <h2>También te puede interesar</h2>
              <Link to={catalog.path}>
                Ver más <ArrowRight size={15} />
              </Link>
            </div>

            <div className="pd-related-grid">
              {relatedItems.map((item) => (
                <article
                  key={item.id}
                  className="pd-related-card"
                  onClick={(e) => {
                    if (e.target.closest("button")) return;
                    openRelated(item);
                  }}
                >
                  <div className="pd-related-photo">
                    <ProductThumb product={item} />
                    {item.discountPct > 0 && <span className="pd-related-badge">-{item.discountPct}%</span>}
                    <button
                      type="button"
                      className={`pd-related-fav ${isFavorite(item.id) ? "is-active" : ""}`}
                      onClick={() => toggleFavorite(item)}
                      aria-label={`Favorito ${item.name}`}
                    >
                      <Heart size={16} fill={isFavorite(item.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="pd-related-body">
                    <h3>{item.name}</h3>
                    <div className="pd-related-price">
                      <strong>S/ {item.price.toFixed(2)}</strong>
                      {item.old_price > item.price && <del>S/ {item.old_price.toFixed(2)}</del>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="pd-bottom-banner" aria-label="Colección destacada">
        <div className="pd-bottom-banner-inner">
          <h2>
            Sensualidad
            <em>en cada detalle</em>
          </h2>
          <Link to={catalog.path}>
            Descubre más <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
