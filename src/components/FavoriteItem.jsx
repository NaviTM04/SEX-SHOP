import { Link } from "react-router-dom";
import { ArrowRight, Check, Heart, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";
import productSprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";
import ProductPhotoCarousel from "./ProductPhotoCarousel";
import "./Favorites.css";

const money = (amount) => `S/ ${amount.toFixed(2)}`;

function ReferencePhoto({ cell }) {
  if (!Number.isInteger(cell)) return <Heart size={34} aria-hidden="true" />;
  const desktop = cell >= 6;
  return (
    <span
      className="fav-sprite"
      aria-hidden="true"
      style={{
        backgroundImage: `url(${desktop ? desktopSprite : productSprite})`,
        backgroundPosition: `${(cell % 3) * 50}% ${desktop || cell < 3 ? 0 : 100}%`,
        backgroundSize: desktop ? "300% 100%" : "300% 200%",
      }}
    />
  );
}

// Producto guardado. Lo usan el panel lateral (en fila) y la página (en tarjeta).
export default function FavoriteItem({ product, onNavigate }) {
  const { cart, addToCart, removeFavorite, openCartDrawer } = useShop();
  const link = {
    to: `/producto/${encodeURIComponent(product.id)}`,
    state: { product },
    onClick: onNavigate,
  };
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.old_price ?? product.oldPrice) || 0;
  const needsOptions = product.preview || product.sizes?.length > 0;
  const inCart = cart.some((item) => item.id === product.id);

  let action;
  if (inCart) {
    action = <button type="button" className="fav-action is-in" onClick={openCartDrawer}><Check size={18} aria-hidden="true" />En el carrito</button>;
  } else if (needsOptions) {
    action = <Link className="fav-action" {...link}>Ver producto<ArrowRight size={18} aria-hidden="true" /></Link>;
  } else {
    action = <button type="button" className="fav-action" onClick={() => addToCart(product)}><ShoppingBag size={18} aria-hidden="true" />Agregar al carrito</button>;
  }

  return (
    <article className="fav-item">
      <ProductPhotoCarousel
        product={product}
        className="fav-photo"
        fallback={<ReferencePhoto cell={product.cell} />}
        renderImage={(image) => <Link className="product-photo-link" {...link} aria-label={`Ver ${product.name}`}>{image}</Link>}
      />
      <div className="fav-info">
        <h3><Link {...link}>{product.name}</Link></h3>
        <p className="fav-price"><b>{money(price)}</b>{oldPrice > price && <del>{money(oldPrice)}</del>}</p>
        {action}
      </div>
      <button type="button" className="fav-remove" aria-label={`Quitar ${product.name} de favoritos`} onClick={() => removeFavorite(product.id)}>
        <Heart size={20} fill="currentColor" />
      </button>
    </article>
  );
}
