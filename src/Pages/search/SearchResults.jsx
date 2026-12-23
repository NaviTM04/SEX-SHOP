import { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { useShop } from "../../context/ShopContext";
import ProductShowcase from "../../components/ProductShowcase";
import { categoryScenes } from "../../data/categoryScenes";
import { searchProducts } from "../../utils/productSearch";
import { openWhatsApp } from "../../utils/whatsapp";
import categorySprite from "../../assets/home-product-sprite.webp";
import desktopSprite from "../../assets/home-desktop-products.webp";
import "../../CatalogStorefront.css";
import "./SearchResults.css";

const needsSize = (product) => product.category === "lenceria" && product.sizes?.length > 0;

export default function SearchResults() {
  const { customProducts, isProductsLoading } = useShop();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("q")?.trim() || "";
  const results = useMemo(() => searchProducts(customProducts, query), [customProducts, query]);
  const isSearching = Boolean(query) && isProductsLoading && results.length === 0;

  const openProductDetails = (product) => {
    const productWithContext = { ...product, searchQuery: query };
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(productWithContext));
    navigate(`/producto/${encodeURIComponent(product.id)}`, { state: { product: productWithContext } });
  };

  let title = "¿Qué estás buscando?";
  let hint = "Escríbelo en el buscador o entra a una categoría.";
  if (isSearching) {
    title = `Buscando “${query}”…`;
    hint = "";
  } else if (results.length > 0) {
    title = `Resultados para “${query}”`;
    hint = "";
  } else if (query) {
    title = `No encontramos “${query}”`;
    hint = "Prueba con otra palabra o entra a una categoría.";
  }

  return (
    <section
      className="cat-page"
      style={{
        "--cat-sprite": `url(${categorySprite})`,
        "--cat-desktop-sprite": `url(${desktopSprite})`,
      }}
    >
      <div className="search-head" role="status">
        <h1>{title}</h1>
        {hint && <p>{hint}</p>}
      </div>

      {results.length > 0 && (
        <ProductShowcase
          key={query}
          products={results}
          sizeOptions={[...new Set(results.flatMap((product) => product.sizes || []))]}
          typeOptions={[...new Set(results.map((product) => product.type).filter(Boolean))]}
          defaultSortLabel="Más parecidos"
          featured={false}
          needsSize={needsSize}
          onOpen={openProductDetails}
        />
      )}

      {results.length === 0 && !isSearching && (
        <>
          <ul className="search-categories">
            {categoryScenes.map((scene) => (
              <li key={scene.slug}>
                <Link to={`/${scene.slug}`}>
                  <img src={scene.image} alt="" style={{ objectPosition: scene.position }} />
                  <span>{scene.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="search-help">
            ¿Buscas algo en particular? <button type="button" onClick={openWhatsApp}>Escríbenos</button>
          </p>
        </>
      )}
    </section>
  );
}
