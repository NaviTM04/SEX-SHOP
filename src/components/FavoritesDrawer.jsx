import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import EmptyHeart from "./EmptyHeart";
import FavoriteItem from "./FavoriteItem";
import "./Favorites.css";

export default function FavoritesDrawer() {
  const {
    favorites,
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
      <aside className="favorites-drawer fav" role="dialog" aria-modal="true" aria-label="Mis favoritos" data-lenis-prevent inert={!favoritesDrawerOpen}>
        <header className="fav-header">
          <Heart size={22} aria-hidden="true" />
          <span>Mis favoritos <small>({favorites.length})</small></span>
          <button type="button" onClick={closeFavoritesDrawer} aria-label="Cerrar"><X size={20} /></button>
        </header>

        {favorites.length ? (
          <>
            <div className="fav-rows" data-lenis-prevent>
              {favorites.map((product) => <FavoriteItem key={product.id} product={product} onNavigate={closeFavoritesDrawer} />)}
            </div>
            <footer className="fav-footer">
              <Link className="fav-cta" to="/favoritos" onClick={closeFavoritesDrawer}>Ver todos en grande</Link>
            </footer>
          </>
        ) : (
          <EmptyHeart open={favoritesDrawerOpen} onNavigate={closeFavoritesDrawer} />
        )}
      </aside>
    </div>
  );
}


