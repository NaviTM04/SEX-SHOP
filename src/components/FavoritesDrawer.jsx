import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import "../FavoritesDrawer.css";

function EmptyFavoritesIllustration() {
  return (
    <svg className="favorites-empty-illustration" viewBox="0 0 260 260" role="img" aria-label="Bolsa de compras con corazón y lencería">
      <circle cx="130" cy="130" r="112" fill="#fff3f5" />
      <path d="M96 91V70a34 34 0 0 1 68 0v21" fill="none" stroke="#b5122f" strokeWidth="7" strokeLinecap="round" />
      <path d="M77 91h106l12 105a15 15 0 0 1-15 17H80a15 15 0 0 1-15-17L77 91Z" fill="#fff" stroke="#b5122f" strokeWidth="7" strokeLinejoin="round" />
      <path d="M130 157s-22-13-22-29a13 13 0 0 1 22-9 13 13 0 0 1 22 9c0 16-22 29-22 29Z" fill="none" stroke="#b5122f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m83 174 20-18 27 13 27-13 20 18-8 23-21-7-18 20-18-20-21 7-8-23Z" fill="#bd1838" stroke="#96102b" strokeWidth="3" strokeLinejoin="round" />
      <path d="m103 156-7 27m61-27 7 27m-41-11 7 5 7-5" fill="none" stroke="#f7b1bf" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 116v20m-10-10h20m158-84v20m-10-10h20m-9 111v14m-7-7h14" fill="none" stroke="#d9a441" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function FavoritesDrawer() {
  const {
    favorites,
    removeFavorite,
    addToCart,
    favoritesDrawerOpen,
    closeFavoritesDrawer,
  } = useShop();

  useEffect(() => {
    if (!favoritesDrawerOpen) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && closeFavoritesDrawer();
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("favorites-drawer-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("favorites-drawer-open");
    };
  }, [favoritesDrawerOpen, closeFavoritesDrawer]);

  return (
    <div className={`favorites-drawer-layer ${favoritesDrawerOpen ? "is-open" : ""}`} aria-hidden={!favoritesDrawerOpen}>
      <button className="favorites-drawer-backdrop" aria-label="Cerrar favoritos" onClick={closeFavoritesDrawer} tabIndex={favoritesDrawerOpen ? 0 : -1} />
      <aside className="favorites-drawer" role="dialog" aria-modal="true" aria-label="Mis favoritos" inert={!favoritesDrawerOpen}>
        <header className="favorites-drawer-header">
          <span><Heart /> Mis favoritos <small>({favorites.length})</small></span>
          <button onClick={closeFavoritesDrawer} aria-label="Cerrar"><X /></button>
        </header>

        {favorites.length ? <>
          <div className="favorites-drawer-items">
            {favorites.map((product) => (
              <article className="favorites-drawer-item" key={product.id}>
                 <Link className="favorites-drawer-thumb" to={`/producto/${product.id}`} onClick={closeFavoritesDrawer} aria-label={`Ver ${product.name}`}>
                   {product.image ? <img src={product.image} alt="" loading="lazy" decoding="async" /> : <Heart />}
                 </Link>
                 <div className="favorites-drawer-info">
                   <strong><Link to={`/producto/${product.id}`} onClick={closeFavoritesDrawer}>{product.name}</Link></strong>
                  <span>S/ {product.price.toFixed(2)}</span>
                  <button className="favorites-drawer-add add-cart-button" onClick={() => addToCart(product)}>
                    <ShoppingBag size={15} /> Agregar al carrito
                  </button>
                </div>
                <button className="favorites-drawer-remove" aria-label={`Quitar ${product.name} de favoritos`} onClick={() => removeFavorite(product.id)}>
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>
          <footer className="favorites-drawer-footer">
            <Link className="favorites-drawer-primary" to="/favoritos" onClick={closeFavoritesDrawer}>Ver todos mis favoritos <ArrowRight size={16} /></Link>
            <button className="favorites-drawer-continue" onClick={closeFavoritesDrawer}>Seguir explorando</button>
          </footer>
        </> : (
          <div className="favorites-drawer-empty favorites-empty">
            <div className="favorites-empty-art"><EmptyFavoritesIllustration /></div>
            <h3>Aún no tienes favoritos</h3>
            <p>Guarda los productos que te gusten y los encontrarás aquí para comprarlos después.</p>
            <Link className="favorites-empty-cta" to="/categorias" onClick={closeFavoritesDrawer}><Heart size={22} />Explorar productos<ArrowRight size={22} /></Link>
          </div>
        )}
      </aside>
    </div>
  );
}
