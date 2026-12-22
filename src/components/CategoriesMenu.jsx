import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, Flower2, Gem, Heart, LayoutGrid, Link2, Shirt, Sparkles, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import { catalogIndex } from "../data/catalogProducts";
import { catalogVideos } from "../data/catalogVideos";
import { useShop } from "../context/ShopContext";
import { mergeCustomProducts } from "../utils/catalogHelpers";
import productsSprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";
import "./CategoriesMenu.css";

const categories = [
  { slug: "lenceria", cell: 0, label: "Lencería", Icon: Shirt },
  { slug: "juguetes", cell: 2, label: "Juguetes", Icon: Heart },
  { slug: "cosmetica", cell: 8, path: "/cosmetica-erotica", label: "Cosmética Erótica", Icon: Sparkles },
  { slug: "bdsm", cell: 3, label: "BDSM", Icon: Link2 },
  { slug: "para-el", cell: 4, label: "Para Él", Icon: Users },
  { slug: "para-ella", cell: 1, label: "Para Ella", Icon: Flower2 },
  { slug: "ofertas", cell: 5, label: "Ofertas", Icon: Gem },
];

function ProductImage({ product }) {
  if (product.image) return <img src={product.image} alt="" loading="lazy" />;
  if (!Number.isInteger(product.cell)) return <Shirt size={30} aria-hidden="true" />;
  const desktop = product.cell >= 6;
  return <span className="mega-product-sprite" aria-hidden="true" style={{
    backgroundImage: `url(${desktop ? desktopSprite : productsSprite})`,
    backgroundPosition: `${(product.cell % 3) * 50}% ${product.cell < 3 || desktop ? 0 : 100}%`,
    backgroundSize: desktop ? "300% 100%" : "300% 200%",
  }} />;
}

export default function CategoriesMenu() {
  const { customProducts } = useShop();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);
  const category = categories[active];
  const url = category.path ?? `/${category.slug}`;
  const { poster, menuImage = poster, position } = catalogVideos[url.slice(1)];
  const inventory = mergeCustomProducts([], customProducts.filter((item) => item.is_active !== false), category.slug);
  const examples = catalogIndex.filter((item) => String(item.id).startsWith(`${category.slug}-`));
  const products = (inventory.length ? inventory : examples).slice(0, 8);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    const closeWithEscape = (event) => {
      if (event.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [open]);

  return (
    <div className="mega-categories" ref={root}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse" && !event.currentTarget.querySelector(".mega-panel")?.contains(document.activeElement)) setOpen(false); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button ref={trigger} type="button" className="mega-trigger" aria-controls="mega-categories-panel" aria-expanded={open}
        onClick={(event) => setOpen(event.detail && event.nativeEvent.pointerType === "mouse" ? true : !open)}>
        <LayoutGrid size={20} /> Categorías <ChevronDown size={16} />
      </button>
      <section className="mega-panel" id="mega-categories-panel" aria-label="Explorar categorías" hidden={!open}>
        <div className="mega-rail" role="group" aria-label="Colecciones">
          {categories.map(({ slug, label, Icon }, index) => (
            <button type="button" key={slug} aria-pressed={active === index}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(index); }} onClick={() => setActive(index)}>
              <Icon size={23} /><span>{label}</span><ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className="mega-selection">
          <div className="mega-heading"><h2>{category.label}</h2><Link to={url} onClick={() => setOpen(false)}>Ver todo <ArrowRight size={15} /></Link></div>
          <div className="mega-products">
            {products.map((product) => (
              <Link key={product.id} to={`/producto/${encodeURIComponent(product.id)}`} state={{ product: { ...product, catalogSlug: category.slug } }} onClick={() => setOpen(false)}>
                <span className="mega-product-photo"><ProductImage product={product} /></span>
                <span>{product.name}</span>
              </Link>
            ))}
            {!products.length && <p className="mega-empty">Estamos preparando esta colección.</p>}
          </div>
          <Link className="mega-all" to="/categorias" onClick={() => setOpen(false)}>Todas las categorías <ArrowRight size={15} /></Link>
        </div>
        <div className="mega-banner" style={{ backgroundImage: `linear-gradient(0deg, rgb(60 0 9 / 98%), rgb(60 0 9 / 88%) 125px, rgb(60 0 9 / 0%) 225px), url(${menuImage})`, backgroundPosition: menuImage === poster ? position : "center top" }}>
          <span>Descubre nuestra colección</span>
          <strong>{category.label}</strong>
          <Link to={url} onClick={() => setOpen(false)}>Ver colección <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}

export function MobileCategoriesSheet({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1001px)");
    const closeOnDesktop = () => { if (desktop.matches) onClose(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open, onClose]);

  return (
    <dialog ref={dialogRef} id="mobile-category-sheet" className="category-sheet" aria-labelledby="category-sheet-title"
      onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="category-sheet-content">
        <div className="category-sheet-handle" aria-hidden="true" />
        <div className="category-sheet-heading">
          <LayoutGrid size={26} aria-hidden="true" />
          <h2 id="category-sheet-title">Categorías</h2>
          <button type="button" className="category-sheet-close" aria-label="Cerrar categorías" onClick={onClose}><X size={25} /></button>
        </div>
        <div className="category-sheet-grid">
          {categories.map((category) => (
            <Link key={category.slug} className="category-sheet-tile" to={category.path ?? `/${category.slug}`} onClick={onClose}>
              <ProductImage product={category} />
              <span className="category-sheet-label"><strong>{category.slug === "juguetes" ? "Juguetes sexuales" : category.label}</strong><ChevronRight size={18} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
        <Link className="category-sheet-all" to="/categorias" onClick={onClose}>Ver todas las categorías <ArrowRight size={20} /></Link>
      </div>
    </dialog>
  );
}
