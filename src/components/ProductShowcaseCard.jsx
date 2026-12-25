import { Heart, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import ProductPhotoCarousel from "./ProductPhotoCarousel";

// Los datos vienen como "Silicona; negro; 26,5 × 38,5 cm": bastan los dos primeros.
const summarize = (material) =>
  String(material || "").split(";").map((part) => part.trim()).filter(Boolean).slice(0, 2).join(", ");

export default function ProductShowcaseCard({
  product,
  featured = false,
  favorite,
  fallback,
  needsSize = false,
  swipePhotos = true,
  onOpen,
  onAdd,
  onToggleFavorite,
}) {
  const price = Number(product.price || 0);
  const oldPrice = Number(product.old_price || product.oldPrice || 0);
  const discount =
    product.discountPct ||
    (oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0);
  const details = summarize(product.material);
  const action = needsSize ? "Elegir talla" : "Agregar al carrito";

  return (
    <article
      className={featured ? "vitrina-card vitrina-card--featured" : "vitrina-card"}
      onClick={(event) => {
        if (!event.target.closest("button, a")) onOpen(product);
      }}
    >
      <ProductPhotoCarousel product={product} className="vitrina-photo" fallback={fallback} previewOnHover swipe={swipePhotos}>
        <button
          type="button"
          className={favorite ? "vitrina-fav is-active" : "vitrina-fav"}
          aria-label={`Favorito ${product.name}`}
          aria-pressed={favorite}
          onClick={() => onToggleFavorite(product)}
        >
          <Heart size={20} fill={favorite ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          className="vitrina-add"
          aria-label={`${action}: ${product.name}`}
          onClick={() => (needsSize ? onOpen(product) : onAdd(product))}
        >
          <Plus size={22} aria-hidden="true" />
          <span>{action}</span>
        </button>
      </ProductPhotoCarousel>

      <h3>
        <Link
          to={`/producto/${encodeURIComponent(product.id)}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            onOpen(product);
          }}
        >
          {product.name}
        </Link>
      </h3>
      {details && <p className="vitrina-details">{details}</p>}
      {!product.preview && Number(product.rating) > 0 && Number(product.reviews) > 0 && (
        <p className="vitrina-rating">
          <Star size={14} fill="currentColor" aria-hidden="true" />
          {Number(product.rating).toFixed(1)} ({Number(product.reviews)} reseñas)
        </p>
      )}
      <p className="vitrina-price">
        <strong>S/ {price.toFixed(2)}</strong>
        {oldPrice > price && <del>S/ {oldPrice.toFixed(2)}</del>}
        {discount > 0 && <span>-{discount}%</span>}
      </p>
    </article>
  );
}
