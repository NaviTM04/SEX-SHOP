
import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Truck,
  CreditCard,
  ShieldCheck,
  Headphones,
  Menu,
  X,
  ShoppingCart,
  LayoutGrid,
  ChevronDown,
  House
} from "lucide-react";

import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import { allCatalogProducts } from "../data/catalogProducts";

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function highlightSearchMatch(value, query) {
  const text = String(value || "Producto destacado");
  const lowerText = text.toLocaleLowerCase("es");
  const lowerQuery = query.toLocaleLowerCase("es");
  const matchStart = lowerText.indexOf(lowerQuery);

  if (matchStart < 0 || !lowerQuery) return text;

  return (
    <>
      {text.slice(0, matchStart)}
      <mark>{text.slice(matchStart, matchStart + query.length)}</mark>
      {text.slice(matchStart + query.length)}
    </>
  );
}

function Header() {
  const { favorites, cartCount, customProducts, openCartDrawer, openFavoritesDrawer } = useShop();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCatalogPage = [
    "/para-ella",
    "/para-el",
    "/lenceria",
    "/juguetes",
    "/cosmetica-erotica",
    "/bdsm",
    "/ofertas",
  ].includes(pathname);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(queryFromUrl);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  useEffect(() => {
    setSearchTerm(queryFromUrl);
    setIsMenuOpen(false);
  }, [queryFromUrl]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const normalizedSearchTerm = normalizeSearchText(searchTerm.trim());
  const searchSuggestions = normalizedSearchTerm
    ? [...(customProducts || []), ...allCatalogProducts]
        .filter((product, index, products) => {
          const searchableText = normalizeSearchText([
            product.name,
            product.title,
            product.category,
            product.material,
            product.type,
            product.tag,
          ].join(" "));

          return (
            searchableText.includes(normalizedSearchTerm) &&
            products.findIndex((candidate) => String(candidate.id) === String(product.id)) === index
          );
        })
        .slice(0, 5)
    : [];

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/buscar?q=${encodeURIComponent(query)}`);
    setIsSearchOpen(false);
  };

  const handleSuggestionClick = (product) => {
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(product));
    setIsSearchOpen(false);
    navigate(`/producto/${encodeURIComponent(product.id)}`, { state: { product } });
  };

  const navigation = [
    { name: "Inicio", path: "/" },
    { name: "Para Ella", path: "/para-ella" },
    { name: "Para Él", path: "/para-el" },
    { name: "Lencería", path: "/lenceria" },
    { name: "Juguetes", path: "/juguetes" },
    { name: "Cosmética Erótica", path: "/cosmetica-erotica" },
    { name: "BDSM", path: "/bdsm" },
    { name: "Ofertas", path: "/ofertas" },
  ];

  return (
    <header className={`header${isHome || isCatalogPage ? " header--storefront" : ""}${isCatalogPage ? " header--catalog-sticky" : ""}`}>
      <div className="top-bar">
        <span className="free-shipping-notice">
          <Truck /> Envío gratis desde S/ 150*
        </span>

        <span>
          <ShieldCheck /> Compra segura y discreta
        </span>

        <span>
          <CreditCard /> Hasta 12 cuotas sin interés
        </span>

        <span>
          <Headphones /> Atención personalizada
        </span>
      </div>

      <div className="main-header">
        <Link className="logo" to="/">
          <div>
            Osad<span>ía</span><b>♥</b>
          </div>
          <small>VIVE TU DESEO</small>
        </Link>

        <form
          className={`search-box${isSearchOpen && searchSuggestions.length ? " is-suggesting" : ""}`}
          onSubmit={handleSearch}
          onFocus={() => setIsSearchOpen(true)}
          onBlur={() => window.setTimeout(() => setIsSearchOpen(false), 150)}
          role="search"
        >
          <input
            type="text"
            placeholder={isHome || isCatalogPage ? "Buscar productos..." : "¿Qué deseas explorar hoy?"}
            aria-label="Buscar productos"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setIsSearchOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsSearchOpen(false);
            }}
          />

          <button type="submit" aria-label="Buscar">
            <Search />
          </button>

          {isSearchOpen && searchSuggestions.length > 0 && (
            <div className="search-suggestions" role="listbox" aria-label="Sugerencias de productos">
              {searchSuggestions.map((product) => (
                <button
                  type="button"
                  className="search-suggestion"
                  key={product.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSuggestionClick(product)}
                >
                  <img
                    src={product.image}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                  <span className="search-suggestion-info">
                    <strong>
                      {highlightSearchMatch(product.name || product.title, searchTerm.trim())}
                    </strong>
                    <small>{product.material || product.category || "Producto destacado"}</small>
                  </span>
                  <b>S/ {Number(product.price || 0).toFixed(2)}</b>
                </button>
              ))}
            </div>
          )}
        </form>

        <div className="header-actions">
          {isHome && <button className="store-search-trigger" type="button" aria-label="Ir a buscar productos" onClick={() => document.querySelector(".header--storefront .search-box input")?.focus()}><Search /></button>}
          <Link to="/mi-cuenta" aria-label="Mi cuenta">
            <UserRound />
            <span className="header-action-label">Mi cuenta</span>
          </Link>

          <button className="header-favorites-trigger" type="button" onClick={openFavoritesDrawer}>
            <Heart />
            <span className="header-action-label">Favoritos</span>
            <i className="header-count" key={favorites.length}>
              {favorites.length}
            </i>
          </button>

          <button className="header-cart-trigger" type="button" onClick={openCartDrawer}>
            {isHome ? <ShoppingCart /> : <ShoppingBag />}
            <span className="header-action-label">Mi carrito</span>
            <i className="header-count" key={cartCount}>
              {cartCount}
            </i>
          </button>
        </div>

        <button
          type="button"
          className="header-menu-toggle"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-expanded={isMenuOpen}
          aria-controls="main-navigation"
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <nav id="main-navigation" className={`navigation${isMenuOpen ? " is-open" : ""}`}>
        {isHome && <Link className="store-nav-categories" to="/buscar"><Menu /><strong>Categorías</strong><ChevronDown size={15} /></Link>}
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <nav className="mobile-bottom-nav" aria-label="Accesos rápidos">
        <Link to="/" aria-label="Inicio" aria-current={isHome ? "page" : undefined}>
          <House />
          <span>Inicio</span>
        </Link>
        {isHome ? <a href="#categorias" aria-label="Categorías"><LayoutGrid /><span>Categorías</span></a> : <Link to="/buscar" aria-label="Buscar productos"><Search /><span>Buscar</span></Link>}
        <button type="button" onClick={openFavoritesDrawer} aria-label="Abrir favoritos">
          <Heart />
          <span>Favoritos</span>
        </button>
        <button type="button" onClick={openCartDrawer} aria-label="Abrir carrito">
          {isHome ? <ShoppingCart /> : <ShoppingBag />}
          <span>Carrito</span>
          {cartCount > 0 && <i>{cartCount}</i>}
        </button>
        {isHome && <Link to="/mi-cuenta" aria-label="Mi cuenta"><UserRound /><span>Mi cuenta</span></Link>}
      </nav>
    </header>
  );
}

export default Header;
