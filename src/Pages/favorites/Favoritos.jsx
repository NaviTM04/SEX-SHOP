import { Trash2 } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import EmptyHeart from "../../components/EmptyHeart";
import FavoriteItem from "../../components/FavoriteItem";
import "../../components/Favorites.css";

export default function Favoritos() {
  const { favorites, clearFavorites, showToast } = useShop();

  const clearList = () => {
    const undo = clearFavorites();
    showToast({ title: "Favoritos vaciados", message: "Quitamos todos los productos guardados.", undo });
  };

  if (!favorites.length) {
    return <section className="fav fav-page"><EmptyHeart /></section>;
  }

  return (
    <section className="fav fav-page">
      <div className="fav-head">
        <div>
          <h1>Mis favoritos</h1>
          <p aria-live="polite">{favorites.length} {favorites.length === 1 ? "producto guardado" : "productos guardados"}</p>
        </div>
        <button type="button" className="fav-clear" onClick={clearList}><Trash2 size={17} aria-hidden="true" />Vaciar lista</button>
      </div>
      <div className="fav-grid">
        {favorites.map((product) => <FavoriteItem key={product.id} product={product} />)}
      </div>
    </section>
  );
}
