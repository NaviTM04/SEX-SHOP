import { openWhatsApp } from "../utils/whatsapp";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  House,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";

import { useShop } from "../context/ShopContext";
import { mergeCustomProducts } from "../utils/catalogHelpers";
import { catalogVideos } from "../data/catalogVideos";
import LoopVideo from "./LoopVideo";
import ProductPhotoCarousel from "./ProductPhotoCarousel";
import heroImage from "../assets/home-lingerie-hero.webp";
import categorySprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";
import "../CatalogStorefront.css";

const PRICE_RANGES = [
  { id: "p1", label: "Hasta S/ 49.90", min: 0, max: 49.9 },
  { id: "p2", label: "S/ 50 – S/ 99.90", min: 50, max: 99.9 },
  { id: "p3", label: "S/ 100 – S/ 149.90", min: 100, max: 149.9 },
  { id: "p4", label: "Más de S/ 150", min: 150, max: Infinity },
];

const COLOR_SWATCHES = [
  { id: "rojo", label: "Rojo", hex: "#cf001e" },
  { id: "negro", label: "Negro", hex: "#141414" },
  { id: "rosa", label: "Rosa", hex: "#f48fb1" },
  { id: "beige", label: "Crema", hex: "#f3e5d0" },
  { id: "blanco", label: "Blanco", hex: "#ffffff", bordered: true },
];

const PAGE_SIZE = 12;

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

function SpriteThumb({ cell = 0 }) {
  const isDesktop = cell >= 6;
  const x = `${(cell % 3) * 50}%`;
  const y = isDesktop ? "50%" : cell < 3 ? "0%" : "100%";
  return (
    <span
      aria-hidden="true"
      className={`cat-sprite-thumb ${isDesktop ? "cat-sprite-thumb--desktop" : ""}`}
      style={{ "--cell-x": x, "--cell-y": y }}
    />
  );
}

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
  const { toggleFavorite, isFavorite, addToCart, customProducts, isProductsLoading } = useShop();
  const navigate = useNavigate();
  const isLingerie = slug === "lenceria";

  const [selectedPrices, setSelectedPrices] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    price: true,
    size: true,
    color: true,
    type: true,
  });

  // Sin inventario propio, la categoría muestra sus productos de referencia.
  const combinedProducts = useMemo(() => {
    const merged = mergeCustomProducts(baseProducts, customProducts.filter((item) => item.is_active !== false), category);
    return merged.length > 0 || isProductsLoading ? merged : fallbackProducts;
  }, [baseProducts, customProducts, category, fallbackProducts, isProductsLoading]);

  // Solo se ofrecen filtros que algún producto de la categoría puede cumplir.
  const sizes = sizeOptions.filter((size) => combinedProducts.some((product) => product.sizes?.includes(size)));
  const types = typeOptions.filter((type) => combinedProducts.some((product) => product.type === type));
  const swatches = COLOR_SWATCHES.filter((swatch) =>
    combinedProducts.some((product) => product.color === swatch.id)
  );
  const hasReviews = combinedProducts.some((product) => !product.preview && Number(product.reviews) > 0);
  const heroCell = HERO_CELLS[slug];
  const heroVideo = catalogVideos[slug];
  const heroClass = ["cat-hero"];
  if (heroVideo) heroClass.push("cat-hero--video");
  if (heroVideo?.tone === "pink") heroClass.push("cat-hero--video-pink");
  if (heroVideo?.fit) heroClass.push("cat-hero--video-fit");
  if (heroVideo?.tone === "dark") heroClass.push("cat-hero--video-dark");
  else if (heroCell !== undefined) heroClass.push("cat-hero--product");

  const toggleItem = (setter, value) => {
    setPage(1);
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const clearAllFilters = () => {
    setSelectedPrices([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedTypes([]);
    setPage(1);
  };

  const filteredProducts = useMemo(() => {
    const list = combinedProducts.filter((product) => {
      const price = Number(product.price) || 0;
      const priceOk =
        selectedPrices.length === 0 ||
        selectedPrices.some((rangeId) => {
          const range = PRICE_RANGES.find((r) => r.id === rangeId);
          return range ? price >= range.min && price <= range.max : true;
        });

      const sizeOk =
        selectedSizes.length === 0 ||
        selectedSizes.some((s) => product.sizes?.includes(s));

      const colorOk =
        selectedColors.length === 0 ||
        selectedColors.includes(product.color);

      const typeOk =
        selectedTypes.length === 0 ||
        selectedTypes.includes(product.type);

      return priceOk && sizeOk && colorOk && typeOk;
    });

    const sorted = [...list];
    if (sort === "low") {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "rating") {
      sorted.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else {
      sorted.sort((a, b) => Number(b.reviews || 0) - Number(a.reviews || 0));
    }
    return sorted;
  }, [combinedProducts, selectedPrices, selectedSizes, selectedColors, selectedTypes, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  const openProductDetails = (product) => {
    const productWithContext = { ...product, catalogSlug: slug, catalogTitle: title };
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(productWithContext));
    navigate(`/producto/${encodeURIComponent(product.id)}`, { state: { product: productWithContext } });
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hasActiveFilters =
    selectedPrices.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    selectedTypes.length > 0;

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
      ) : <div className="cat-main" id="cat-products">
        <aside className={`cat-sidebar ${mobileFiltersOpen ? "is-open" : ""}`}>
          <div className="cat-sidebar-header">
            <h2>Filtros</h2>
            <button
              type="button"
              className="cat-clear-btn"
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
            >
              Limpiar todo <X size={14} />
            </button>
          </div>

          <div className="cat-filter-group">
            <button
              type="button"
              className="cat-filter-toggle"
              onClick={() => toggleGroup("price")}
              aria-expanded={openGroups.price}
            >
              <span>Precio</span>
              {openGroups.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openGroups.price && (
              <div className="cat-filter-list">
                {PRICE_RANGES.map((range) => (
                  <label className="cat-checkbox" key={range.id}>
                    <input
                      type="checkbox"
                      checked={selectedPrices.includes(range.id)}
                      onChange={() => toggleItem(setSelectedPrices, range.id)}
                    />
                    <span>{range.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {sizes.length > 0 && (
            <div className="cat-filter-group">
              <button
                type="button"
                className="cat-filter-toggle"
                onClick={() => toggleGroup("size")}
                aria-expanded={openGroups.size}
              >
                <span>Talla</span>
                {openGroups.size ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openGroups.size && (
                <div className="cat-filter-list">
                  {sizes.map((size) => (
                    <label className="cat-checkbox" key={size}>
                      <input
                        type="checkbox"
                        checked={selectedSizes.includes(size)}
                        onChange={() => toggleItem(setSelectedSizes, size)}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {swatches.length > 0 && <div className="cat-filter-group">
            <button
              type="button"
              className="cat-filter-toggle"
              onClick={() => toggleGroup("color")}
              aria-expanded={openGroups.color}
            >
              <span>Color</span>
              {openGroups.color ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openGroups.color && (
              <div className="cat-swatches">
                {swatches.map((swatch) => {
                  const active = selectedColors.includes(swatch.id);
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={swatch.label}
                      aria-label={`Color ${swatch.label}`}
                      aria-pressed={active}
                      className={`cat-swatch ${swatch.bordered ? "is-bordered" : ""} ${active ? "is-active" : ""}`}
                      style={{ backgroundColor: swatch.hex }}
                      onClick={() => toggleItem(setSelectedColors, swatch.id)}
                    />
                  );
                })}
              </div>
            )}
          </div>}

          {types.length > 0 && (
            <div className="cat-filter-group">
              <button
                type="button"
                className="cat-filter-toggle"
                onClick={() => toggleGroup("type")}
                aria-expanded={openGroups.type}
              >
                <span>Tipo</span>
                {openGroups.type ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openGroups.type && (
                <div className="cat-filter-list">
                  {types.map((type) => (
                    <label className="cat-checkbox" key={type}>
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => toggleItem(setSelectedTypes, type)}
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>

        <div className="cat-content">
          {isLingerie && types.length > 0 && <div className="cat-lingerie-types" role="group" aria-label="Tipo de lencería">
            <button type="button" aria-pressed={!selectedTypes.length} onClick={() => { setSelectedTypes([]); setPage(1); }}>Todos</button>
            {types.map((type) => (
              <button type="button" key={type} aria-pressed={selectedTypes.includes(type)} onClick={() => toggleItem(setSelectedTypes, type)}>
                {({ Conjunto: "Conjuntos", Body: "Bodys", Babydoll: "Baby Dolls" })[type] ?? type}
              </button>
            ))}
          </div>}
          <div className="cat-toolbar">
            <div className="cat-toolbar-left">
              <button
                type="button"
                className="cat-mobile-filter-btn"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={16} />
                Filtros
              </button>

            </div>

            <label className="cat-sort">
              <span>Ordenar por:</span>
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
              >
                <option value="popular">Destacados</option>
                <option value="low">Menor precio</option>
                <option value="high">Mayor precio</option>
                {hasReviews && <option value="rating">Mejor valorados</option>}
              </select>
              <ChevronDown size={15} />
            </label>
          </div>

          <div className="cat-results-row">
            <p className="cat-results-count" aria-live="polite">{filteredProducts.length} {filteredProducts.length === 1 ? "producto" : "productos"}</p>
            <button type="button" className="cat-help" onClick={openWhatsApp}>¿Necesitas ayuda?</button>
          </div>

          {visibleProducts.length > 0 ? (
            <div className="cat-grid">
              {visibleProducts.map((product) => {
                const oldPrice = Number(product.old_price || product.oldPrice || 0);
                const price = Number(product.price || 0);
                const discount =
                  product.discountPct ||
                  (oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0);

                return (
                  <article
                    className="cat-card"
                    key={product.id}
                    onClick={(event) => {
                      if (event.target.closest("button, a")) return;
                      openProductDetails(product);
                    }}
                  >
                    <ProductPhotoCarousel
                      product={product}
                      className="cat-card-photo"
                      fallback={<SpriteThumb cell={product.cell ?? 0} />}
                    >
                      {discount > 0 && <span className="cat-card-badge">-{discount}%</span>}
                      <button
                        type="button"
                        className={`cat-card-fav ${isFavorite(product.id) ? "is-active" : ""}`}
                        aria-label={`Favorito ${product.name}`}
                        aria-pressed={isFavorite(product.id)}
                        onClick={() => toggleFavorite(product)}
                      >
                        <Heart size={18} fill={isFavorite(product.id) ? "currentColor" : "none"} />
                      </button>
                    </ProductPhotoCarousel>

                    <div className="cat-card-body">
                      <h3>{product.name}</h3>
                      {!product.preview && Number(product.rating) > 0 && Number(product.reviews) > 0 && <div className="cat-card-rating">
                        <Star size={14} fill="#f4a300" color="#f4a300" />
                        <strong>{Number(product.rating).toFixed(1)}</strong>
                        <span>({Number(product.reviews)} reseñas)</span>
                      </div>}
                      <div className="cat-card-price">
                        <strong>S/ {price.toFixed(2)}</strong>
                        {oldPrice > price && <del>S/ {oldPrice.toFixed(2)}</del>}
                      </div>
                      <button
                        type="button"
                        className="cat-card-add"
                        onClick={() => isLingerie && product.sizes?.length ? openProductDetails(product) : addToCart(product)}
                      >
                        <ShoppingCart size={16} />
                        {isLingerie && product.sizes?.length ? "Elegir talla" : "Agregar al carrito"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="cat-empty">
              <p>No hay productos que coincidan con estos filtros.</p>
              <button type="button" onClick={clearAllFilters}>
                Ver todos los productos
              </button>
            </div>
          )}

          {filteredProducts.length > 0 && (
            <div className="cat-pagination-bar">
              <span>
                Mostrando {startIndex + 1} – {Math.min(startIndex + PAGE_SIZE, filteredProducts.length)} de{" "}
                {filteredProducts.length} productos
              </span>

              <div className="cat-pagination">
                <button
                  type="button"
                  aria-label="Página anterior"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={pageNum === currentPage ? "is-active" : ""}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Página siguiente"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>}
    </section>
  );
}
