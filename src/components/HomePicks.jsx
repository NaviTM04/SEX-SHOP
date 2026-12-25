import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { useShop } from "../context/ShopContext";
import { categoryScenes } from "../data/categoryScenes";
import { getProductImages } from "../utils/productImages";
import ProductShowcaseCard from "./ProductShowcaseCard";
import "./ProductShowcase.css";
import "./HomePicks.css";

const ROW_SIZE = 8;
const OFFERS_SIZE = 6;

const faqs = [
  { question: "¿Qué dice la caja?", answer: "Solo tu nombre, tu dirección y tu teléfono. Nada sobre los productos." },
  { question: "¿Qué aparece en mi tarjeta?", answer: "El cobro puede aparecer como “OSADIA”, sin el detalle de los productos." },
  { question: "¿Cuánto cuesta el envío?", answer: "Es gratis desde S/ 150, según la cobertura disponible. En compras menores depende de tu ubicación." },
];

const saving = (product) => Math.max(0, Number(product.old_price || 0) - Number(product.price));
const savingRate = (product) => saving(product) / Number(product.old_price);
const needsSize = (product) => product.category === "lenceria" && product.sizes?.length > 0;
const isAvailable = (product) => product.is_active !== false && (product.stock == null || Number(product.stock) > 0);
const findScene = (category) => categoryScenes.find(({ slug }) => slug === category || slug === `${category}-erotica`);

// Toma un producto de cada categoría por turno, para que ninguna acapare la portada.
function mixByCategory(products, limit) {
  const groups = [...new Set(products.map(({ category }) => category))]
    .map((category) => products.filter((product) => product.category === category));
  const mixed = [];
  for (let turn = 0; mixed.length < Math.min(limit, products.length); turn += 1) {
    groups.forEach((group) => group[turn] && mixed.push(group[turn]));
  }
  return mixed.slice(0, limit);
}

function FeaturedRow({ products, onOpen }) {
  const { addToCart, toggleFavorite, isFavorite } = useShop();
  const rowRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const updateEdges = () => {
    const row = rowRef.current;
    if (!row) return;
    const start = row.scrollLeft < 8;
    const end = row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
  };

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(rowRef.current);
    return () => observer.disconnect();
  }, []);

  const slide = (direction) => rowRef.current.scrollBy({
    left: direction * rowRef.current.clientWidth * 0.7,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });

  return (
    <>
      {!(edges.start && edges.end) && <div className="picks-arrows">
        <button type="button" aria-label="Productos anteriores" disabled={edges.start} onClick={() => slide(-1)}><ChevronLeft size={20} /></button>
        <button type="button" aria-label="Productos siguientes" disabled={edges.end} onClick={() => slide(1)}><ChevronRight size={20} /></button>
      </div>}
      <div className="picks-row" ref={rowRef} onScroll={updateEdges}>
        {products.map((product) => (
          <ProductShowcaseCard
            key={product.id}
            product={product}
            favorite={isFavorite(product.id)}
            needsSize={needsSize(product)}
            swipePhotos={false}
            onOpen={onOpen}
            onAdd={addToCart}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </div>
    </>
  );
}

// Parte baja de la portada: destacados por colección, ofertas y dudas antes de comprar.
export default function HomePicks() {
  const { customProducts } = useShop();
  const navigate = useNavigate();
  const [selected, setSelected] = useState("");

  const inventory = useMemo(() => customProducts.filter(isAvailable), [customProducts]);
  const mixed = useMemo(() => mixByCategory(inventory, ROW_SIZE), [inventory]);
  const offers = useMemo(() => {
    const discounted = inventory
      .filter((product) => saving(product) > 0 && !mixed.includes(product))
      .sort((a, b) => savingRate(b) - savingRate(a));
    return mixByCategory(discounted, OFFERS_SIZE);
  }, [inventory, mixed]);

  const collections = [...new Set(inventory.map((product) => product.category))]
    .map((category) => ({ category, scene: findScene(category) }))
    .filter(({ scene }) => scene);
  const current = collections.find(({ category }) => category === selected);
  const featured = current ? inventory.filter((product) => product.category === selected).slice(0, ROW_SIZE) : mixed;

  const openProduct = (product) => navigate(`/producto/${encodeURIComponent(product.id)}`, { state: { product } });

  return (
    <div className="home-picks">
      {featured.length > 0 && <section aria-labelledby="picks-title">
        <div className="store-section-heading">
          <h2 id="picks-title">Productos destacados</h2>
          <Link to={current ? `/${current.scene.slug}` : "/categorias"} aria-label={current ? `Ver todo ${current.scene.name}` : "Ver todas las categorías"}>Ver todo <ArrowRight size={17} /></Link>
        </div>
        {collections.length > 1 && <div className="picks-tabs" role="group" aria-label="Elegir colección">
          <button type="button" aria-pressed={!current} onClick={() => setSelected("")}>Todo</button>
          {collections.map(({ category, scene }) => (
            <button key={category} type="button" aria-pressed={category === selected} onClick={() => setSelected(category)}>{scene.name}</button>
          ))}
        </div>}
        <FeaturedRow key={current ? selected : "todo"} products={featured} onOpen={openProduct} />
      </section>}

      {offers.length > 0 && <section aria-labelledby="offers-title">
        <div className="store-section-heading">
          <h2 id="offers-title">Ofertas</h2>
          <Link to="/ofertas" aria-label="Ver todas las ofertas">Ver todas <ArrowRight size={17} /></Link>
        </div>
        <ul className="picks-offers">
          {offers.map((product) => (
            <li key={product.id}>
              <Link to={`/producto/${encodeURIComponent(product.id)}`} state={{ product }}>
                <span className="picks-offer-photo"><img src={getProductImages(product)[0]} alt="" loading="lazy" decoding="async" /></span>
                <span className="picks-offer-name">
                  <strong>{product.name}</strong>
                  <small>{findScene(product.category)?.name} <b>Ahorras S/ {saving(product).toFixed(2).replace(".00", "")}</b></small>
                </span>
                <span className="picks-offer-price">
                  <strong>S/ {Number(product.price).toFixed(2)}</strong>
                  <del>S/ {Number(product.old_price).toFixed(2)}</del>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>}

      <section className="picks-faq" aria-labelledby="picks-faq-title">
        <div>
          <h2 id="picks-faq-title">Antes de comprar</h2>
          <Link to="/preguntas-frecuentes">Ver todas las preguntas</Link>
        </div>
        <dl>
          {faqs.map(({ question, answer }) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}
