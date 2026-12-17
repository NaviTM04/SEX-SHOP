import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProductImages } from "../utils/productImages";
import "./ProductPhotoCarousel.css";

// Foto de producto con galería: muestra flechas al pasar el cursor y
// permite alternar las imágenes sin salir de la tarjeta.
export default function ProductPhotoCarousel({
  product,
  className = "",
  imageClassName = "",
  fallback = null,
  renderImage,
  onImageError,
  children,
  loading = "lazy",
  decoding = "async",
  ...rest
}) {
  const images = useMemo(() => getProductImages(product), [product]);
  const [index, setIndex] = useState(0);
  const hasMultiple = images.length > 1;
  const currentImage = images[index] || "";

  useEffect(() => {
    setIndex(0);
  }, [product?.id]);

  useEffect(() => {
    setIndex((current) => (current < images.length ? current : 0));
  }, [images.length]);

  const move = (direction) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIndex((current) => (current + direction + images.length) % images.length);
  };

  const imageNode = currentImage ? (
    <img
      src={currentImage}
      alt={product?.name || ""}
      className={imageClassName}
      loading={loading}
      decoding={decoding}
      onError={onImageError}
    />
  ) : (
    fallback
  );

  return (
    <div className={`product-photo-carousel ${className}`.trim()} {...rest}>
      {renderImage ? renderImage(imageNode) : imageNode}

      {hasMultiple && (
        <>
          <button
            type="button"
            className="product-photo-arrow product-photo-arrow--prev"
            onClick={move(-1)}
            onKeyDown={(event) => event.stopPropagation()}
            aria-label="Ver imagen anterior"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="product-photo-arrow product-photo-arrow--next"
            onClick={move(1)}
            onKeyDown={(event) => event.stopPropagation()}
            aria-label="Ver imagen siguiente"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {children}
    </div>
  );
}
