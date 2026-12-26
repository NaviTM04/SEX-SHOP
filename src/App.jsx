import { lazy, Suspense, useCallback, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Header from "./components/Header";
import PageErrorBoundary from "./components/PageErrorBoundary";
import WhatsAppButton from "./components/WhatsAppButton";
import Footer from "./components/Footer";
import ScrollRevealController from "./components/ScrollRevealController";
import CartDrawer from "./components/CartDrawer";
import FavoritesDrawer from "./components/FavoritesDrawer";
import SmoothScroll from "./components/SmoothScroll";
import Notice from "./components/Notice";
import BackToTop from "./components/BackToTop";
import IntroSplash from "./components/IntroSplash";
import AgeGate from "./components/AgeGate";
import CookieNotice from "./components/CookieNotice";
import PageTitle from "./components/PageTitle";

// Catálogos
const Home = lazy(() => import("./Pages/Home"));
const ParaElla = lazy(() => import("./Pages/catalog/ParaElla"));
const ParaEl = lazy(() => import("./Pages/catalog/ParaEl"));
const Lenceria = lazy(() => import("./Pages/catalog/Lenceria"));
const Juguetes = lazy(() => import("./Pages/catalog/Juguetes"));
const Cosmetica = lazy(() => import("./Pages/catalog/Cosmetica"));
const BDSM = lazy(() => import("./Pages/catalog/BDSM"));
const Ofertas = lazy(() => import("./Pages/catalog/Ofertas"));

// Nuevas páginas
const CookiesPage = lazy(() => import("./components/CookiesPage"));
const NotFound = lazy(() => import("./components/NotFound"));
const MiCuenta = lazy(() => import("./Pages/account/MiCuenta"));
const TrackOrder = lazy(() => import("./Pages/account/TrackOrder"));
const Favoritos = lazy(() => import("./Pages/favorites/Favoritos"));
const Carrito = lazy(() => import("./Pages/cart/Carrito"));
const Checkout = lazy(() => import("./Pages/checkout/Checkout"));
const ProductDetail = lazy(() => import("./Pages/product/ProductDetail"));
const SearchResults = lazy(() => import("./Pages/search/SearchResults"));
const AboutStore = lazy(() => import("./Pages/about/AboutStore"));
const PrivacySecurity = lazy(() => import("./Pages/legal/PrivacySecurity"));
const PaymentMethods = lazy(() => import("./Pages/legal/PaymentMethods"));
const DiscreetShipping = lazy(() => import("./Pages/legal/DiscreetShipping"));
const ComplaintsBook = lazy(() => import("./Pages/legal/ComplaintsBook"));
const CategoriesPage = lazy(() => import("./Pages/catalog/AllCategories"));
const HelpFaq = lazy(() => import("./Pages/legal/HelpFaq"));
const AdminDashboard = lazy(() => import("./Pages/admin/AdminDashboard"));

import "./App.css";
import "./HomeReference.css";
import "./Storefront.css";
import "./StorefrontRefinements.css";
import "./DarkTheme.css";

function App() {
  const { pathname } = useLocation();
  const [introFinished, setIntroFinished] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const confirmAge = useCallback(() => setAgeConfirmed(true), []);
  const finishIntro = useCallback(() => setIntroFinished(true), []);
  const isHome = pathname === "/";
  // El panel es una herramienta de trabajo: va sin intro, menú ni pie de la tienda.
  const isStore = !pathname.startsWith("/admin");
  const isCategoryDirectory = pathname === "/categorias";
  return (
    <div className={isHome ? "app-shell app-shell--home" : isCategoryDirectory ? "app-shell app-shell--directory" : "app-shell"}>
      <PageTitle />
      {isStore && (
        <>
          <IntroSplash onFinish={finishIntro} />
          <AgeGate ready={introFinished} onConfirm={confirmAge} />
          <SmoothScroll />
          <Header />
          <ScrollRevealController />
        </>
      )}

      <main>
        <PageErrorBoundary path={pathname}>
        <Suspense fallback={<div className="route-loading" role="status">Cargando experiencia…</div>}>
          <Routes>
          {/* Página principal */}
          <Route path="/" element={<Home />} />
          <Route path="/categorias" element={<CategoriesPage />} />
          <Route path="/preguntas-frecuentes" element={<HelpFaq />} />

          {/* Catálogos */}
          <Route path="/para-ella" element={<ParaElla />} />
          <Route path="/para-el" element={<ParaEl />} />
          <Route path="/lenceria" element={<Lenceria />} />
          <Route path="/juguetes" element={<Juguetes />} />
          <Route path="/cosmetica-erotica" element={<Cosmetica />} />
          <Route path="/bdsm" element={<BDSM />} />
          <Route path="/ofertas" element={<Ofertas />} />

          {/* Cuenta, favoritos y carrito */}
          <Route path="/mi-cuenta" element={<MiCuenta />} />
          <Route path="/seguir-pedido" element={<TrackOrder />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/producto/:productId" element={<ProductDetail />} />
          <Route path="/buscar" element={<SearchResults />} />
          <Route path="/sobre-nosotros" element={<AboutStore />} />
          <Route path="/privacidad-y-seguridad" element={<PrivacySecurity />} />
          <Route path="/cookies" element={<CookiesPage />} />
          <Route path="/metodos-de-pago" element={<PaymentMethods />} />
          <Route path="/envios-discretos" element={<DiscreetShipping />} />
          <Route path="/libro-de-reclamaciones" element={<ComplaintsBook />} />

          {/* Panel Administrador */}
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </PageErrorBoundary>
      </main>

      {isStore && (
        <>
          <Footer />
          {ageConfirmed && <CookieNotice />}
          <WhatsAppButton />
          <BackToTop />
          <CartDrawer />
          <FavoritesDrawer />
        </>
      )}
      <Notice />
    </div>
  );
}

export default App;
