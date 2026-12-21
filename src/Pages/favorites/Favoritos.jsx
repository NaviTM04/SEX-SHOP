import { ArrowRight, Heart, PackageCheck, ShieldCheck, ShoppingCart, Star, Trash2, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import ProductPhotoCarousel from "../../components/ProductPhotoCarousel";
import heroImage from "../../assets/home-lingerie-hero.webp";
import productSprite from "../../assets/home-product-sprite.webp";
import desktopSprite from "../../assets/home-desktop-products.webp";
import "./Favoritos.css";

function FavoriteImage({ product }) {
  if (product.image) return <img src={product.image} alt="" loading="lazy" decoding="async" />;
  if (!Number.isInteger(product.cell)) return <Heart size={38} aria-hidden="true" />;
  const desktop = product.cell >= 6;
  return <span className="saved-product-sprite" aria-hidden="true" style={{
    backgroundImage: `url(${desktop ? desktopSprite : productSprite})`,
    backgroundPosition: `${(product.cell % 3) * 50}% ${desktop || product.cell < 3 ? 0 : 100}%`,
    backgroundSize: desktop ? "300% 100%" : "300% 200%",
  }} />;
}

function FavoriteCard({ product, onRemove, onAdd }) {
  const destination = `/producto/${encodeURIComponent(product.id)}`;
  const productState = { product };
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.old_price ?? product.oldPrice) || 0;
  const discount = oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;
  const rating = Number(product.rating);
  const needsOptions = product.preview || product.sizes?.length > 0;

  return (
    <article className="saved-product">
      <ProductPhotoCarousel
        product={product}
        className="saved-product-image"
        fallback={<FavoriteImage product={{ ...product, image: "" }} />}
        renderImage={(image) => (
          <Link className="product-photo-link" to={destination} state={productState} aria-label={`Ver ${product.name}`}>
            {image}
          </Link>
        )}
      >
        {discount > 0 && <span className="saved-discount">−{discount}%</span>}
      </ProductPhotoCarousel>
      <button type="button" className="saved-product-remove" onClick={() => onRemove(product.id)} aria-label={`Quitar ${product.name} de favoritos`}>
        <Heart fill="currentColor" size={23} />
      </button>
      <div className="saved-product-details">
        <h3><Link to={destination} state={productState}>{product.name}</Link></h3>
        {rating > 0 && Number(product.reviews) > 0 && <p className="saved-rating"><Star size={16} fill="currentColor" aria-hidden="true" /><span>{rating.toFixed(1)}{` (${product.reviews} reseñas)`}</span></p>}
        <div className="saved-price"><strong>S/ {price.toFixed(2)}</strong>{oldPrice > price && <del>S/ {oldPrice.toFixed(2)}</del>}</div>
        {needsOptions ? <Link className="saved-primary" to={destination} state={productState}>Ver producto <ArrowRight size={16} /></Link> : (
          <button type="button" className="saved-primary" onClick={() => onAdd(product)}><ShoppingCart size={17} /> Agregar al carrito</button>
        )}
      </div>
    </article>
  );
}

export default function Favoritos() {
  const { favorites, removeFavorite, addToCart, showToast, clearFavorites } = useShop();
  const clearList = () => {
    clearFavorites();
    showToast({ title: "Favoritos vaciados", message: "Se eliminaron todos tus productos guardados.", type: "info" });
  };

  return (
    <section className="saved-page">
      <div className="saved-banner" style={{ "--saved-banner-image": `url(${heroImage})` }}>
        <span>TU SELECCIÓN PERSONAL</span>
        <h1>Mis favoritos <Heart aria-hidden="true" /></h1>
        <p>Aquí tienes los productos que más te gustan.</p>
      </div>
      {favorites.length ? (
        <div className="saved-layout">
          <aside className="saved-sidebar">
            <h2><Heart size={25} aria-hidden="true" /> Mis favoritos</h2>
            <p>Guarda tus productos favoritos y vuelve a ellos cuando quieras.</p>
            <button type="button" onClick={clearList}><Trash2 size={16} /> Limpiar lista</button>
          </aside>
          <section className="saved-list" aria-label="Productos guardados">
            <p className="saved-count" aria-live="polite">{favorites.length} {favorites.length === 1 ? "producto" : "productos"}</p>
            <div className="saved-grid">{favorites.map((product) => <FavoriteCard key={product.id} product={product} onRemove={removeFavorite} onAdd={addToCart} />)}</div>
          </section>
        </div>
      ) : (
        <div className="saved-empty">
          <Heart size={38} aria-hidden="true" />
          <h2>Aún no tienes favoritos</h2>
          <p>Toca el corazón de un producto para guardarlo aquí.</p>
          <Link className="saved-primary" to="/categorias">Explorar productos <ArrowRight size={17} /></Link>
        </div>
      )}
      <div className="saved-trust" aria-label="Beneficios de tu compra">
        <span><ShieldCheck aria-hidden="true" /> Compra segura</span>
        <span><Truck aria-hidden="true" /> Envíos a todo el Perú</span>
        <span><PackageCheck aria-hidden="true" /> Empaque discreto</span>
      </div>
    </section>
  );
}
