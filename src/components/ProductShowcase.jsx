import { useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

import { useShop } from "../context/ShopContext";
import { openWhatsApp } from "../utils/whatsapp";
import ProductShowcaseCard from "./ProductShowcaseCard";
import SpriteThumb from "./SpriteThumb";
import "./ProductShowcase.css";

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

// Un producto protagonista (ocupa cuatro espacios) y doce normales llenan cuatro filas.
const FEATURED_PAGE_SIZE = 13;
const PAGE_SIZE = 12;
const MIN_FOR_FEATURED = 5;

const TYPE_LABELS = { Conjunto: "Conjuntos", Body: "Bodys", Babydoll: "Baby Dolls" };

// Listado con filtros, orden y páginas; lo usan las categorías y el buscador.
export default function ProductShowcase({
  products,
  sizeOptions = [],
  typeOptions = [],
  defaultSortLabel = "Destacados",
  featured = true,
  needsSize,
  onOpen,
}) {
  const { toggleFavorite, isFavorite, addToCart } = useShop();

  const [selectedPrices, setSelectedPrices] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [sort, setSort] = useState("default");
  const [page, setPage] = useState(1);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const listRef = useRef(null);

  // Solo se ofrecen filtros que algún producto de la lista puede cumplir.
  const sizes = sizeOptions.filter((size) => products.some((product) => product.sizes?.includes(size)));
  const types = typeOptions.filter((type) => products.some((product) => product.type === type));
  const swatches = COLOR_SWATCHES.filter((swatch) =>
    products.some((product) => product.color === swatch.id)
  );
  const priceRanges = PRICE_RANGES.filter((range) =>
    products.some((product) => Number(product.price) >= range.min && Number(product.price) <= range.max)
  );
  const hasReviews = products.some((product) => !product.preview && Number(product.reviews) > 0);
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
    const list = products.filter((product) => {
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
    }
    return sorted;
  }, [products, selectedPrices, selectedSizes, selectedColors, selectedTypes, sort]);

  const pageSize = featured ? FEATURED_PAGE_SIZE : PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

  const changePage = (nextPage) => {
    setPage(nextPage);
    listRef.current?.scrollIntoView();
  };

  // La línea principal filtra por tipo; si los productos no lo indican, por precio.
  const byType = types.length > 1;
  const tabs = byType
    ? types.map((type) => ({ id: type, label: TYPE_LABELS[type] ?? type }))
    : priceRanges.length > 1 ? priceRanges : [];
  const selectedTabs = byType ? selectedTypes : selectedPrices;
  const setSelectedTabs = byType ? setSelectedTypes : setSelectedPrices;
  const chooseTab = (ids) => {
    setSelectedTabs(ids);
    setPage(1);
  };
  const moreGroups = [
    { label: "Precio", options: byType && priceRanges.length > 1 ? priceRanges : [], selected: selectedPrices, setter: setSelectedPrices },
    { label: "Talla", options: sizes.map((size) => ({ id: size, label: size })), selected: selectedSizes, setter: setSelectedSizes },
    { label: "Color", options: swatches, selected: selectedColors, setter: setSelectedColors },
  ].filter((group) => group.options.length > 0);
  const moreCount = moreGroups.reduce((total, group) => total + group.selected.length, 0);
  const hasFeatured = featured && visibleProducts.length >= MIN_FOR_FEATURED;

  return (
    <div className="vitrina" id="cat-products" ref={listRef}>
      <div className="vitrina-bar">
        {tabs.length > 0 && (
          <div className="vitrina-tabs" role="group" aria-label={byType ? "Filtrar por tipo" : "Filtrar por precio"}>
            <button type="button" aria-pressed={selectedTabs.length === 0} onClick={() => chooseTab([])}>Todo</button>
            {tabs.map((tab) => (
              <button type="button" key={tab.id} aria-pressed={selectedTabs.includes(tab.id)} onClick={() => chooseTab([tab.id])}>
                {tab.label}
              </button>
            ))}
          </div>
        )}
        <div className="vitrina-tools">
          <p aria-live="polite">{filteredProducts.length} {filteredProducts.length === 1 ? "producto" : "productos"}</p>
          {moreGroups.length > 0 && (
            <button type="button" className="vitrina-more" aria-expanded={moreFiltersOpen} onClick={() => setMoreFiltersOpen((open) => !open)}>
              <SlidersHorizontal size={16} aria-hidden="true" />
              Más filtros{moreCount > 0 && ` (${moreCount})`}
            </button>
          )}
          <label className="vitrina-sort">
            <select
              aria-label="Ordenar productos"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
            >
              <option value="default">{defaultSortLabel}</option>
              <option value="low">Menor precio</option>
              <option value="high">Mayor precio</option>
              {hasReviews && <option value="rating">Mejor valorados</option>}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>
      </div>

      {moreFiltersOpen && moreGroups.length > 0 && (
        <div className="vitrina-panel">
          {moreGroups.map((group) => (
            <fieldset key={group.label}>
              <legend>{group.label}</legend>
              {group.options.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className="vitrina-chip"
                  aria-pressed={group.selected.includes(option.id)}
                  onClick={() => toggleItem(group.setter, option.id)}
                >
                  {option.hex && <i style={{ backgroundColor: option.hex }} aria-hidden="true" />}
                  {option.label}
                </button>
              ))}
            </fieldset>
          ))}
        </div>
      )}

      {visibleProducts.length > 0 ? (
        <div className="vitrina-grid">
          {visibleProducts.map((product, index) => (
            <ProductShowcaseCard
              key={product.id}
              product={product}
              featured={hasFeatured && index === 0}
              favorite={isFavorite(product.id)}
              fallback={<SpriteThumb cell={product.cell ?? 0} />}
              needsSize={Boolean(needsSize?.(product))}
              onOpen={onOpen}
              onAdd={addToCart}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="vitrina-empty">
          <p>No hay productos que coincidan con estos filtros.</p>
          <button type="button" onClick={clearAllFilters}>Ver todos los productos</button>
        </div>
      )}

      <div className="vitrina-foot">
        <p>
          ¿No sabes cuál elegir?
          <button type="button" className="vitrina-help" onClick={openWhatsApp}>Escríbenos</button>
        </p>
        {totalPages > 1 && (
          <nav className="vitrina-pages" aria-label="Páginas de productos">
            <button type="button" aria-label="Página anterior" disabled={currentPage <= 1} onClick={() => changePage(currentPage - 1)}>
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                aria-label={`Página ${pageNum}`}
                aria-current={pageNum === currentPage ? "page" : undefined}
                onClick={() => changePage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
            <button type="button" aria-label="Página siguiente" disabled={currentPage >= totalPages} onClick={() => changePage(currentPage + 1)}>
              <ChevronRight size={18} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
