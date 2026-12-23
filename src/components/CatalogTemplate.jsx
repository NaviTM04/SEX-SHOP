import { openWhatsApp } from "../utils/whatsapp";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Heart,
  House,
} from "lucide-react";

import { useShop } from "../context/ShopContext";
import { mergeCustomProducts } from "../utils/catalogHelpers";
import { catalogVideos } from "../data/catalogVideos";
import LoopVideo from "./LoopVideo";
import ProductShowcase from "./ProductShowcase";
import SpriteThumb from "./SpriteThumb";
import heroImage from "../assets/home-lingerie-hero.webp";
import categorySprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";
import "../CatalogStorefront.css";

// Producto que protagoniza el banner de cada categoría (celda del sprite).
// Lencería conserva la fotografía de campaña.
const HERO_CELLS = {
  "para-ella": 7,
  "para-el": 4,
  juguetes: 2,
  "cosmetica-erotica": 8,
  bdsm: 3,
  ofertas: 5,
};

const hasSizes = (product) => product.sizes?.length > 0;

export default function CatalogTemplate({
  slug,
  category = slug,
  eyebrow,
  title,
  accentTitle,
  subtitle,
  sizes: sizeOptions = ["S", "M", "L", "XL"],
  types: typeOptions = ["Conjunto", "Body", "Babydoll", "Sexy"],
  baseProducts = [],
  fallbackProducts = [],
}) {
  const { customProducts, isProductsLoading } = useShop();
  const navigate = useNavigate();
  const isLingerie = slug === "lenceria";

  // Sin inventario propio, la categoría muestra sus productos de referencia.
  const combinedProducts = useMemo(() => {
    const merged = mergeCustomProducts(baseProducts, customProducts.filter((item) => item.is_active !== false), category);
    const products = merged.length > 0 || isProductsLoading ? merged : fallbackProducts;
    return [...products].sort((a, b) => Number(b.reviews || 0) - Number(a.reviews || 0));
  }, [baseProducts, customProducts, category, fallbackProducts, isProductsLoading]);

  const heroCell = HERO_CELLS[slug];
  const heroVideo = catalogVideos[slug];
  const heroClass = ["cat-hero"];
  if (heroVideo) heroClass.push("cat-hero--video");
  if (heroVideo?.tone === "pink") heroClass.push("cat-hero--video-pink");
  if (heroVideo?.fit) heroClass.push("cat-hero--video-fit");
  if (heroVideo?.tone === "dark") heroClass.push("cat-hero--video-dark");
  else if (heroCell !== undefined) heroClass.push("cat-hero--product");

  const openProductDetails = (product) => {
    const productWithContext = { ...product, catalogSlug: slug, catalogTitle: title };
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(productWithContext));
    navigate(`/producto/${encodeURIComponent(product.id)}`, { state: { product: productWithContext } });
  };

  return (
    <section
      className={isLingerie ? "cat-page cat-page--lingerie" : "cat-page"}
      style={{
        "--cat-hero": `url(${heroImage})`,
        "--cat-sprite": `url(${categorySprite})`,
        "--cat-desktop-sprite": `url(${desktopSprite})`,
      }}
    >
      {isLingerie && <nav className="cat-lingerie-breadcrumb" aria-label="Ruta de navegación">
        <Link to="/" aria-label="Inicio"><House size={18} /></Link><ChevronRight size={14} aria-hidden="true" />
        <Link to="/categorias">Categorías</Link><ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">Lencería</span>
      </nav>}
      <div className={heroClass.join(" ")} style={heroVideo?.background && { "--hero-bg": heroVideo.background }}>
        {heroVideo && <LoopVideo key={slug} video={heroVideo.video} poster={heroVideo.poster} position={heroVideo.position} />}
        {!heroVideo && heroCell !== undefined && <span className="cat-hero-product" aria-hidden="true"><SpriteThumb cell={heroCell} /></span>}
        <div className="cat-hero-inner">
          <div className="cat-hero-copy">
            <p className="cat-hero-eyebrow">
              {eyebrow} <span aria-hidden="true" />
            </p>
            <h1>
              {isLingerie && <span className="cat-lingerie-mobile-title">Lencería</span>}
              <span className="cat-hero-title-text">{title} <span>{accentTitle}</span></span>
            </h1>
            <p className="cat-hero-subtitle">{subtitle}</p>
            {isLingerie && <p className="cat-lingerie-mobile-copy">Sensualidad en cada detalle <Heart size={17} aria-hidden="true" /></p>}
            {combinedProducts.length > 0 && <a className="cat-hero-cta" href="#cat-products">
              Ver productos <ArrowRight size={16} />
            </a>}
          </div>
        </div>
      </div>

      {combinedProducts.length === 0 ? (
        <div className="cat-coming" role="status">
          {isProductsLoading ? <p>Cargando productos…</p> : <>
            <h2>Estamos preparando esta colección</h2>
            <p>Todavía no hay productos disponibles aquí. Escríbenos y te ayudamos a encontrar lo que buscas.</p>
            <div className="cat-coming-actions">
              <button type="button" className="cat-hero-cta" onClick={openWhatsApp}>Consultar por WhatsApp</button>
              <Link to="/ofertas">Ver productos en oferta</Link>
            </div>
          </>}
        </div>
      ) : <ProductShowcase
        key={slug}
        products={combinedProducts}
        sizeOptions={sizeOptions}
        typeOptions={typeOptions}
        needsSize={isLingerie ? hasSizes : undefined}
        onOpen={openProductDetails}
      />}
    </section>
  );
}
