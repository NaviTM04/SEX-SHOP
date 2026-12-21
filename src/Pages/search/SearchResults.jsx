import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";

import { useShop } from "../../context/ShopContext";
import ProductPhotoCarousel from "../../components/ProductPhotoCarousel";
import { allCatalogProducts } from "../../data/catalogProducts";
import categorySprite from "../../assets/home-product-sprite.webp";
import desktopSprite from "../../assets/home-desktop-products.webp";
import "../../CatalogStorefront.css";

const PAGE_SIZE = 12;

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

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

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

export default function SearchResults() {
  const { customProducts, toggleFavorite, isFavorite, addToCart } = useShop();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("q")?.trim() || "";
  const normalizedQuery = normalizeText(query);
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  const [selectedPrices, setSelectedPrices] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    price: true,
    size: true,
    color: true,
    type: true,
  });

  const fullProductList = useMemo(
    () => [
      ...(customProducts || []).map((product) => ({
        ...product,
        id: String(product.id),
        name: product.name,
        price: Number(product.price),
        oldPrice: product.old_price ? Number(product.old_price) : null,
        material: product.material || "",
        category: product.category || "",
        tag: product.tag || "",
        image: product.image,
      })),
      ...allCatalogProducts,
    ],
    [customProducts]
  );

  const baseResults = useMemo(() => {
    if (!terms.length) return [];

    return fullProductList
      .map((product) => {
        const name = normalizeText(product.name);
        const haystack = normalizeText(
          [product.name, product.category, product.material, product.type, product.tag].join(" ")
        );
        if (!terms.every((term) => haystack.includes(term))) return null;

        let score = 3;
        if (name === normalizedQuery) score = 0;
        else if (name.startsWith(normalizedQuery)) score = 1;
        else if (name.includes(normalizedQuery)) score = 2;

        return { product, score };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score;
        return Number(b.product.reviews || 0) - Number(a.product.reviews || 0);
      })
      .map((entry) => entry.product);
  }, [fullProductList, terms, normalizedQuery]);

  const availableSizes = [...new Set(baseResults.flatMap((product) => product.sizes || []))];
  const availableColors = COLOR_SWATCHES.filter((swatch) =>
    baseResults.some((product) => product.color === swatch.id)
  );
  const hasReviews = baseResults.some((product) => Number(product.reviews) > 0);

  const availableTypes = useMemo(
    () =>
      [...new Set(baseResults.map((product) => product.type).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, "es")
      ),
    [baseResults]
  );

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
    const list = baseResults.filter((product) => {
      const price = Number(product.price) || 0;
      const priceOk =
        selectedPrices.length === 0 ||
        selectedPrices.some((rangeId) => {
          const range = PRICE_RANGES.find((item) => item.id === rangeId);
          return range ? price >= range.min && price <= range.max : true;
        });

      const sizeOk =
        selectedSizes.length === 0 ||
        selectedSizes.some((size) => product.sizes?.includes(size));

      const colorOk =
        selectedColors.length === 0 || selectedColors.includes(product.color);

      const typeOk =
        selectedTypes.length === 0 || selectedTypes.includes(product.type);

      return priceOk && sizeOk && colorOk && typeOk;
    });

    if (sort === "low") return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "high") return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "rating")
      return [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));

    return list;
  }, [baseResults, selectedPrices, selectedSizes, selectedColors, selectedTypes, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  const openProductDetails = (product) => {
    const productWithContext = { ...product, searchQuery: query };
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(productWithContext));
    navigate(`/producto/${encodeURIComponent(product.id)}`, {
      state: { product: productWithContext },
    });
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const focusSearch = () => {
    const input = document.querySelector(".header .search-box input");
    if (input) {
      input.focus();
      input.select?.();
    }
  };

  const hasActiveFilters =
    selectedPrices.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    selectedTypes.length > 0;

  return (
    <section
      className="cat-page"
      style={{
        "--cat-sprite": `url(${categorySprite})`,
        "--cat-desktop-sprite": `url(${desktopSprite})`,
      }}
    >
      <div className="cat-hero cat-hero--plain">
        <div className="cat-hero-inner">
          <div className="cat-hero-copy">
            <p className="cat-hero-eyebrow">
              Búsqueda
            </p>
            <h1>
              {query ? (
                <>
                  Resultados para <span>“{query}”</span>
                </>
              ) : (
                <>
                  Busca tu <span>próximo favorito</span>
                </>
              )}
            </h1>
            <p className="cat-hero-subtitle">
              {query
                ? `${baseResults.length} ${baseResults.length === 1 ? "producto encontrado" : "productos encontrados"}`
                : "Explora por nombre, categoría, tipo o material."}
            </p>
            {query && (
              <a className="cat-hero-cta" href="#search-products">
                Ver productos <ArrowRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="cat-main" id="search-products">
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

          {availableSizes.length > 0 && <div className="cat-filter-group">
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
                {availableSizes.map((size) => (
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
          </div>}

          {availableColors.length > 0 && <div className="cat-filter-group">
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
                {availableColors.map((swatch) => {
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

          {availableTypes.length > 0 && (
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
                  {availableTypes.map((type) => (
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
          <div className="cat-toolbar">
            <div className="cat-toolbar-left">
              <button
                type="button"
                className="cat-mobile-filter-btn"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={16} />
                Filtros
              </button>
              <p className="cat-results-count">
                Resultados:{" "}
                <strong>
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "producto" : "productos"}
                </strong>
              </p>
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
                <option value="relevance">Relevancia</option>
                <option value="low">Menor precio</option>
                <option value="high">Mayor precio</option>
                {hasReviews && <option value="rating">Mejor valorados</option>}
              </select>
              <ChevronDown size={15} />
            </label>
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
                        onClick={() => addToCart(product)}
                      >
                        <ShoppingCart size={16} />
                        Agregar al carrito
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="cat-empty">
              {!query ? (
                <>
                  <p>Escribe en el buscador para encontrar tu próximo favorito.</p>
                  <button type="button" onClick={focusSearch}>
                    Buscar productos
                  </button>
                </>
              ) : hasActiveFilters ? (
                <>
                  <p>No hay productos que coincidan con estos filtros.</p>
                  <button type="button" onClick={clearAllFilters}>
                    Quitar filtros
                  </button>
                </>
              ) : (
                <>
                  <p>No encontramos productos para “{query}”.</p>
                  <button type="button" onClick={() => navigate("/para-ella")}>
                    Ver todos los productos
                  </button>
                </>
              )}
            </div>
          )}

          {filteredProducts.length > 0 && (
            <div className="cat-pagination-bar">
              <span>
                Mostrando {startIndex + 1} –{" "}
                {Math.min(startIndex + PAGE_SIZE, filteredProducts.length)} de{" "}
                {filteredProducts.length} productos
              </span>

              <div className="cat-pagination">
                <button
                  type="button"
                  aria-label="Página anterior"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    className={pageNumber === currentPage ? "is-active" : ""}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Página siguiente"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
