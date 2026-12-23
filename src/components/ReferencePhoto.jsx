import { ShoppingBag } from "lucide-react";
import productSprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";

// Foto de los productos de referencia, que comparten una sola imagen dividida en celdas.
export default function ReferencePhoto({ cell }) {
  if (!Number.isInteger(cell)) return <ShoppingBag size={34} aria-hidden="true" />;
  const desktop = cell >= 6;
  return (
    <span
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        backgroundImage: `url(${desktop ? desktopSprite : productSprite})`,
        backgroundPosition: `${(cell % 3) * 50}% ${desktop || cell < 3 ? 0 : 100}%`,
        backgroundSize: desktop ? "300% 100%" : "300% 200%",
        mixBlendMode: "multiply",
      }}
    />
  );
}
