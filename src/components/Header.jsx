import CategoriesMenu, { MobileCategoriesSheet } from "./CategoriesMenu";

import { useEffect, useState } from "react";
import {
  Moon, Sun,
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
  House,
  ArrowRight
} from "lucide-react";

import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import menuLogo from "../assets/logo-menu.png";
import { allCatalogProducts } from "../data/catalogProducts";
import categorySprite from "../assets/home-product-sprite.png";
import desktopSprite from "../assets/home-desktop-products.png";

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function highlightSearchMatch(value, query) {  const text = String(value || "Producto destacado");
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

function SuggestionThumb({ product }) {
  if (product.image) {
    return (
      <img
        src={product.image}
        alt=""
        onError={(event) => {
          event.currentTarget.style.visibility = "hidden";
        }}
      />
    );
  }

  const cell = Number(product.cell) || 0;
  const isDesktopSprite = cell >= 6;

  return (
    <span
      aria-hidden="true"
      className={`search-suggestion-art${isDesktopSprite ? " search-suggestion-art--desktop" : ""}`}
      style={{
        backgroundImage: `url(${isDesktopSprite ? desktopSprite : categorySprite})`,
        "--cell-x": `${(cell % 3) * 50}%`,
        "--cell-y": isDesktopSprite ? "50%" : cell < 3 ? "0%" : "100%",
      }}
    />
  );
}

const topBarMessages = [
  { Icon: Truck, label: "Envío gratis desde S/ 150*", featured: true },
  { Icon: ShieldCheck, label: "Compra segura y discreta" },
  { Icon: CreditCard, label: "Hasta 12 cuotas sin interés" },
  { Icon: Headphones, label: "Atención personalizada" },
];

function Header() {
  const [scrollingDown, setScrollingDown] = useState(false);
  useEffect(() => {
    let previous = window.scrollY;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - previous) < 8 && y > 0) return;
      setScrollingDown(y > 140 && y > previous);
      previous = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("osadia-theme", theme); } catch { /* Private browsing */ }
    setDark(!dark);
  }
  const { favorites, cartCount, customProducts, openCartDrawer, openFavoritesDrawer } = useShop();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCategoryDirectory = pathname === "/categorias";
  const isLingerie = pathname === "/lenceria";
  const isCartPage = pathname === "/carrito";
  const isFavoritesPage = pathname === "/favoritos";
  const isCheckout = pathname === "/checkout";
  const isProductPage = pathname.startsWith("/producto/");
  const isCatalogPage = [
    "/para-ella",
    "/para-el",
    "/lenceria",
    "/juguetes",
    "/cosmetica-erotica",
    "/bdsm",
    "/ofertas",
  ].includes(pathname);
  const isSearchPage = pathname === "/buscar";
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(queryFromUrl);
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  useEffect(() => {
    setSearchTerm(queryFromUrl);
    setIsMenuOpen(false);
    setIsCategorySheetOpen(false);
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
          const productKey = normalizeSearchText(product.name || product.title);

          return (
            searchableText.includes(normalizedSearchTerm) &&
            products.findIndex((candidate) => normalizeSearchText(candidate.name || candidate.title) === productKey) === index
          );
        })
        .slice(0, 6)
    : [];

  const submitSearch = () => {
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/buscar?q=${encodeURIComponent(query)}`);
    setIsSearchOpen(false);
    setActiveSuggestion(-1);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    submitSearch();
  };

  const handleSuggestionClick = (product) => {
    sessionStorage.setItem(`sexshop-product-${product.id}`, JSON.stringify(product));
    setIsSearchOpen(false);
    setActiveSuggestion(-1);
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

  const themeButton = (
    <button className="theme-toggle" type="button" aria-label="Modo oscuro" title={dark ? "Activar modo claro" : "Activar modo oscuro"} aria-pressed={dark} onClick={toggleTheme}>{dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}<span className="theme-toggle-label">Modo oscuro</span></button>
  );
  return (
    <header data-compact={scrollingDown} className={`header${isHome || isCatalogPage || isProductPage || isSearchPage || isCategoryDirectory || isFavoritesPage || isCartPage || isCheckout ? " header--storefront" : ""}${isCatalogPage || isSearchPage ? " header--catalog-sticky" : ""}${isCheckout ? " header--checkout" : ""}${isCartPage ? " header--cart-page" : ""}`}>
      <div className="top-bar" role="region" aria-label="Información de la tienda">
        <div className="top-bar__track">
          {[0, 1].map((copy) => (
            <div className="top-bar__group" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
              {topBarMessages.map(({ Icon, label, featured }) => (
                <span key={label} className={featured ? "free-shipping-notice" : undefined}>
                  <Icon /> {label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="main-header">
        <Link className="logo" to="/">
          <svg className="logo-filter-defs" aria-hidden="true" focusable="false">
            <defs>
              <filter id="logo-white-only" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -0.2126 -0.7152 -0.0722 0 1" />
              </filter>
            </defs>
          </svg>
          <img className="logo__image" src={menuLogo} alt="Osadía" />
        </Link>

        <form
          className={`search-box${isSearchOpen && normalizedSearchTerm ? " is-suggesting" : ""}`}
          onSubmit={handleSearch}
          onFocus={() => setIsSearchOpen(true)}
          onBlur={() => window.setTimeout(() => {
            setIsSearchOpen(false);
            setActiveSuggestion(-1);
          }, 150)}
          role="search"
        >
          <input
            type="text"
            placeholder={isHome || isCatalogPage || isProductPage || isSearchPage || isCategoryDirectory || isFavoritesPage || isCartPage ? "Buscar productos..." : "¿Qué deseas explorar hoy?"}
            aria-label="Buscar productos"
            role="combobox"
            aria-expanded={isSearchOpen && Boolean(normalizedSearchTerm)}
            aria-controls="search-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={activeSuggestion >= 0 ? `search-suggestion-${activeSuggestion}` : undefined}
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setIsSearchOpen(true);
              setActiveSuggestion(-1);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIsSearchOpen(true);
                setActiveSuggestion((current) => Math.min(current + 1, searchSuggestions.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveSuggestion((current) => Math.max(current - 1, -1));
              } else if (event.key === "Enter" && activeSuggestion >= 0 && searchSuggestions[activeSuggestion]) {
                event.preventDefault();
                handleSuggestionClick(searchSuggestions[activeSuggestion]);
              } else if (event.key === "Escape") {
                setIsSearchOpen(false);
                setActiveSuggestion(-1);
              }
            }}
          />

          <button type="submit" aria-label="Buscar">
            <Search />
          </button>

          {isSearchOpen && normalizedSearchTerm && (
            <div className="search-suggestions" id="search-suggestions" role="listbox" aria-label="Sugerencias de productos">
              <p className="search-suggestions-title">Productos</p>
              {searchSuggestions.length ? (
                searchSuggestions.map((product, index) => (
                  <button
                    type="button"
                    id={`search-suggestion-${index}`}
                    className={`search-suggestion${activeSuggestion === index ? " is-active" : ""}`}
                    key={product.id}
                    role="option"
                    aria-selected={activeSuggestion === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveSuggestion(index)}
                    onClick={() => handleSuggestionClick(product)}
                  >
                    <SuggestionThumb product={product} />
                    <span className="search-suggestion-info">
                      <strong>
                        {highlightSearchMatch(product.name || product.title, searchTerm.trim())}
                      </strong>
                      <small>{product.type || product.category || product.material || "Producto destacado"}</small>
                    </span>
                    <b>S/ {Number(product.price || 0).toFixed(2)}</b>
                  </button>
                ))
              ) : (
                <p className="search-suggestions-empty">Sin coincidencias para “{searchTerm.trim()}”.</p>
              )}
              <button
                type="button"
                className="search-suggestions-all"
                onMouseDown={(event) => event.preventDefault()}
                onClick={submitSearch}
              >
                Ver todos los resultados <ArrowRight size={15} />
              </button>
            </div>
          )}
        </form>

        <div className="header-actions">
          {themeButton}
          {isHome && <button className="store-search-trigger" type="button" aria-label="Ir a buscar productos" onClick={() => document.querySelector(".header--storefront .search-box input")?.focus()}><Search /></button>}
          <Link to="/mi-cuenta" aria-label="Mi cuenta">
            <UserRound />
            <span className="header-action-label">Mi cuenta</span>
          </Link>

          <button className="header-favorites-trigger" type="button" aria-label={`Abrir favoritos, ${favorites.length} ${favorites.length === 1 ? "producto" : "productos"}`} onClick={openFavoritesDrawer}>
            <Heart />
            <span className="header-action-label">Favoritos</span>
            <i className="header-count" key={favorites.length}>
              {favorites.length}
            </i>
          </button>

          <button className="header-cart-trigger" aria-label="Abrir carrito" type="button" onClick={openCartDrawer}>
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
          onClick={() => isHome ? setIsCategorySheetOpen(true) : setIsMenuOpen((current) => !current)}
          aria-expanded={isHome ? isCategorySheetOpen : isMenuOpen}
          aria-controls={isHome ? "mobile-category-sheet" : "main-navigation"}
          aria-haspopup={isHome ? "dialog" : undefined}
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <nav id="main-navigation" className={`navigation${isMenuOpen ? " is-open" : ""}${isCheckout ? "" : " navigation--mega"}`}>
        {!isCheckout && <CategoriesMenu key={pathname} />}
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
          >
            {item.name}
          </NavLink>
        ))}
        <div className="desktop-theme-control">{themeButton}</div>
      </nav>

      <nav className={`mobile-bottom-nav${isLingerie ? " mobile-bottom-nav--lingerie" : ""}`} aria-label="Accesos rápidos">
        <Link to="/" aria-label="Inicio" aria-current={isHome ? "page" : undefined}>
          <House />
          <span>Inicio</span>
        </Link>
        {isHome || isLingerie ? <button type="button" aria-current={isLingerie ? "true" : undefined} aria-haspopup="dialog" aria-controls="mobile-category-sheet" aria-expanded={isCategorySheetOpen} onClick={() => setIsCategorySheetOpen(true)}><LayoutGrid /><span>Categorías</span></button> : <Link to="/buscar" aria-label="Buscar productos"><Search /><span>Buscar</span></Link>}
        <button type="button" onClick={openFavoritesDrawer} aria-label="Abrir favoritos">
          <Heart />
          <span>Favoritos</span>
        </button>
        <button type="button" onClick={isCartPage ? undefined : openCartDrawer} aria-label={isCartPage ? "Carrito actual" : "Abrir carrito"} aria-current={isCartPage ? "page" : undefined}>
          {isHome ? <ShoppingCart /> : <ShoppingBag />}
          <span>Carrito</span>
          {cartCount > 0 && <i>{cartCount}</i>}
        </button>
        {(isHome || isLingerie) && <Link to="/mi-cuenta" aria-label="Mi cuenta"><UserRound /><span>Mi cuenta</span></Link>}
      </nav>
      {!isCheckout && <MobileCategoriesSheet open={isCategorySheetOpen} onClose={() => setIsCategorySheetOpen(false)} />}
    </header>
  );
}

export default Header;
