import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, Heart, Minus, Package, Plus } from "lucide-react";
import ProductShowcaseCard from "../../components/ProductShowcaseCard";
import ProductSpecs from "../../components/ProductSpecs";
import { useShop } from "../../context/ShopContext";
import { getProductDescription, getProductSpecs, getProductFromSession } from "../../utils/productDetails";
import { getProductImages } from "../../utils/productImages";
import { FREE_SHIPPING_FROM } from "../../utils/shipping";
import { openWhatsApp } from "../../utils/whatsapp";
import { catalogIndex } from "../../data/catalogProducts";
import categorySprite from "../../assets/home-product-sprite.webp";
import desktopSprite from "../../assets/home-desktop-products.webp";
import "../../components/ProductShowcase.css";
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

const SWIPE_DISTANCE = 36;
const needsSize = (item) => item.category === "lenceria" && item.sizes?.length > 0;

function ProductThumb({ product }) {
  if (product.image) {
    return <img src={product.image} alt={product.name} />;
  }
  const cell = product.cell ?? 0;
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
  const { customProducts, isProductsLoading } = useShop();

  const product =
    location.state?.product ||
    getProductFromSession(productId) ||
    customProducts?.find((p) => String(p.id) === String(productId)) ||
    catalogIndex.find((p) => String(p.id) === String(productId));

  useEffect(() => {
    document.title = product ? `${product.name} | Osadía` : "Producto no encontrado | Osadía";
  }, [product]);

  if (!product && isProductsLoading) {
    return <div className="route-loading" role="status">Cargando producto…</div>;
  }

  if (!product) {
    return (
      <div className="product-page product-page-empty">
        <Package size={38} />
        <h1>No encontramos este producto</h1>
        <p>Vuelve al catálogo para elegir un producto y consultar sus detalles.</p>
        <button className="product-back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Volver al catálogo
        </button>
      </div>
    );
  }

  return <ProductStage key={productId} product={product} />;
}

// Cuenta lo que ya hay en el carrito más lo que se está por agregar.
function ShippingHint({ amount, className }) {
  const missing = FREE_SHIPPING_FROM - amount;
  return (
    <div className={`pd-shipping ${className}`}>
      <p>{missing <= 0
        ? <><strong>Con esto tu envío es gratis</strong>, según la cobertura</>
        : <>Con esto te faltan <strong>S/ {missing.toFixed(2)}</strong> para el envío gratis</>}</p>
      <div aria-hidden="true"><i style={{ width: `${Math.min(100, (amount / FREE_SHIPPING_FROM) * 100)}%` }} /></div>
    </div>
  );
}

function ProductStage({ product }) {
  const navigate = useNavigate();
  const { addToCart, toggleFavorite, isFavorite, customProducts, cartTotal } = useShop();
  const touchStart = useRef(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  // El inventario manda: `category` del registro original es la categoría real.
  const record = customProducts.find((item) => String(item.id) === String(product.id));
  const category = record?.category || product.category || product.catalogSlug || String(product.id).split("-ref-")[0];
  const catalog = catalogLinks[category] || catalogLinks[product.catalogSlug] || { label: "Categorías", path: "/categorias" };
  const specs = getProductSpecs({ ...product, category: record?.category || product.category });
  if (product.sku) specs.push({ kind: "detail", label: "SKU", values: [product.sku] });
  const price = Number(product.price || 0);
  const oldPrice = Number(product.old_price || product.oldPrice || 0);
  const savings = Math.max(0, oldPrice - price);
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colorInfo = COLOR_MAP[product.color?.toLowerCase()];
  const description = getProductDescription(product);
  const lead = product.short_description?.trim() || description;
  const soldOut = record?.stock != null && Number(record.stock) <= 0;
  const favorite = isFavorite(product.id);
  const orderAmount = cartTotal + price * quantity;

  const images = getProductImages(product);
  const gallery = images.length ? images.map((image) => ({ ...product, image })) : [product];
  const currentPhoto = gallery[activePhoto] || gallery[0];

  const handleTouchStart = ({ touches }) => {
    touchStart.current = { x: touches[0].clientX, y: touches[0].clientY };
  };
  const handleTouchEnd = ({ changedTouches }) => {
    if (!touchStart.current) return;
    const deltaX = changedTouches[0].clientX - touchStart.current.x;
    const deltaY = changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(deltaX) < SWIPE_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY)) return;
    setActivePhoto((current) => (current + (deltaX < 0 ? 1 : -1) + gallery.length) % gallery.length);
  };

  const handleAddToCart = () => {
    if (sizes.length && !selectedSize) {
      setSizeError(true);
      document.getElementById("pd-size-first")?.focus();
      return;
    }
    const item = { ...product, selectedSize, selectedColor: colorInfo?.label || product.color };
    addToCart(item, { quantity });
  };

  const others = customProducts.filter(
    (item) => item.is_active !== false && String(item.id) !== String(product.id)
  );
  const relatedItems = [
    ...others.filter((item) => item.category === category),
    ...others.filter((item) => item.category !== category),
  ].slice(0, 4);

  const openRelated = (item) => {
    sessionStorage.setItem(`sexshop-product-${item.id}`, JSON.stringify(item));
    navigate(`/producto/${encodeURIComponent(item.id)}`, { state: { product: item } });
  };

  return (
    <div
      className="pd-page"
      style={{ "--pd-sprite": `url(${categorySprite})`, "--pd-desktop-sprite": `url(${desktopSprite})` }}
    >
      <section className="pd-stage" aria-label="Producto">
        <div className="pd-stage-inner">
          <nav className="pd-breadcrumb" aria-label="Ruta de navegación">
            <Link to="/">Inicio</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to={catalog.path}>{catalog.label}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{product.name}</span>
          </nav>

          <h1>{product.name}</h1>
          <p className="pd-lead">{lead}</p>

          <div className="pd-photo" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <ProductThumb key={activePhoto} product={currentPhoto} />
            <button
              type="button"
              className="pd-fav pd-fav--photo"
              onClick={() => toggleFavorite(product)}
              aria-pressed={favorite}
              aria-label={favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
            >
              <Heart size={21} fill={favorite ? "currentColor" : "none"} />
            </button>
          </div>

          {gallery.length > 1 && <div className="pd-thumbs" role="group" aria-label="Fotos del producto">
            {gallery.map((entry, index) => (
              <button
                key={entry.image}
                type="button"
                onClick={() => setActivePhoto(index)}
                aria-label={`Ver foto ${index + 1}`}
                aria-pressed={activePhoto === index}
              >
                <img src={entry.image} alt="" />
              </button>
            ))}
          </div>}

          {(sizes.length > 0 || colorInfo) && <div className="pd-options">
            {sizes.length > 0 && <div>
              <span id="pd-size-label">Elige tu talla</span>
              <div className="pd-sizes" role="group" aria-labelledby="pd-size-label" aria-describedby={sizeError ? "pd-size-error" : undefined}>
                {sizes.map((size, index) => (
                  <button
                    key={size}
                    type="button"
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
            {colorInfo && <p className="pd-color"><i style={{ backgroundColor: colorInfo.hex }} aria-hidden="true" />Color: <strong>{colorInfo.label}</strong></p>}
          </div>}
        </div>
      </section>

      <section className="pd-buy-bar" aria-label="Comprar">
        <div className="pd-buy-inner">
          <p className="pd-price">
            <strong>S/ {price.toFixed(2)}</strong>
            {savings > 0 && <><del>S/ {oldPrice.toFixed(2)}</del><span>Ahorras S/ {savings.toFixed(2).replace(".00", "")}</span></>}
          </p>
          <ShippingHint amount={orderAmount} className="pd-shipping--bar" />
          <div className="pd-buy-actions">
            <div className="pd-qty" role="group" aria-label="Cantidad">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity === 1} aria-label="Disminuir cantidad"><Minus size={16} /></button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => q + 1)} aria-label="Aumentar cantidad"><Plus size={16} /></button>
            </div>
            <button type="button" className="pd-add" onClick={handleAddToCart} disabled={soldOut}>
              {soldOut ? "Agotado" : <>Agregar<span> al carrito</span></>}
            </button>
            <button
              type="button"
              className="pd-fav pd-fav--bar"
              onClick={() => toggleFavorite(product)}
              aria-pressed={favorite}
              aria-label={favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
            >
              <Heart size={21} fill={favorite ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </section>

      <div className="pd-container">
        <ShippingHint amount={orderAmount} className="pd-shipping--page" />

        <div className="pd-info">
          <section aria-labelledby="pd-specs-title">
            {description !== lead && <>
              <h2>Descripción</h2>
              <p className="pd-description">{description}</p>
            </>}
            {specs.length > 0 && <>
              <h2 id="pd-specs-title">Especificaciones</h2>
              <ProductSpecs specs={specs} />
            </>}
          </section>
          <section className="pd-delivery" aria-labelledby="pd-delivery-title">
            <h2 id="pd-delivery-title">Cómo te llega</h2>
            <p>Enviamos a todo el Perú en una caja cerrada, sin nombres ni fotos de los productos. El plazo se confirma según tu dirección.</p>
            <p>Paga con tarjeta o Yape. El cobro puede aparecer como “OSADIA”, sin el detalle de los productos.</p>
            <div>
              <Link to="/envios-discretos">Ver envíos</Link>
              <Link to="/metodos-de-pago">Ver medios de pago</Link>
              <button type="button" onClick={openWhatsApp}>Hacer una consulta</button>
            </div>
          </section>
        </div>

        {relatedItems.length > 0 && <section className="pd-related" aria-labelledby="pd-related-title">
          <div className="pd-related-head">
            <h2 id="pd-related-title">También te puede interesar</h2>
            <Link to={catalog.path}>Ver {catalog.label} <ArrowRight size={16} /></Link>
          </div>
          <div className="pd-related-grid">
            {relatedItems.map((item) => (
              <ProductShowcaseCard
                key={item.id}
                product={item}
                favorite={isFavorite(item.id)}
                needsSize={needsSize(item)}
                swipePhotos={false}
                onOpen={openRelated}
                onAdd={addToCart}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </section>}
      </div>
    </div>
  );
}
