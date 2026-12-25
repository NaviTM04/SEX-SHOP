import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProductImages } from "../utils/productImages";
import "./ProductPhotoCarousel.css";

const SWIPE_DISTANCE = 36;
const MAX_DOTS = 6;

// Foto de producto con galería: con ratón muestra flechas, en pantallas
// táctiles se desliza y unos puntos indican la imagen actual;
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
  previewOnHover = false,
  swipe = true,
  ...rest
}) {
  const touchStart = useRef(null);
  const swiped = useRef(false);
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

  const handleTouchStart = (event) => {
    const { clientX, clientY } = event.touches[0];
    touchStart.current = { x: clientX, y: clientY };
    swiped.current = false;
  };

  const handleTouchEnd = (event) => {
    if (!swipe || !touchStart.current || !hasMultiple) return;
    const { clientX, clientY } = event.changedTouches[0];
    const deltaX = clientX - touchStart.current.x;
    const deltaY = clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(deltaX) < SWIPE_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY)) return;
    swiped.current = true;
    setIndex((current) => (current + (deltaX < 0 ? 1 : -1) + images.length) % images.length);
  };

  // Un deslizamiento no debe abrir la ficha del producto.
  const handleClickCapture = (event) => {
    if (!swiped.current) return;
    swiped.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  // Con ratón, señalar la foto adelanta la segunda imagen.
  const showOnHover = (next) => (event) => {
    if (previewOnHover && hasMultiple && event.pointerType === "mouse") setIndex(next);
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
    <div
      className={`product-photo-carousel ${className}`.trim()}
      {...rest}
      onPointerEnter={showOnHover(1)}
      onPointerLeave={showOnHover(0)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClickCapture={handleClickCapture}
    >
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
          <span className="product-photo-dots" aria-hidden="true">
            {images.slice(0, MAX_DOTS).map((image, dot) => (
              <i key={image} className={dot === Math.min(index, MAX_DOTS - 1) ? "is-active" : ""} />
            ))}
          </span>
        </>
      )}

      {children}
    </div>
  );
}
