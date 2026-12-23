import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { FREE_SHIPPING_FROM } from "../utils/shipping";
import EmptyBag from "./EmptyBag";
import categorySprite from "../assets/home-product-sprite.webp";
import desktopSprite from "../assets/home-desktop-products.webp";
import "../CartDrawerStorefront.css";

const money = (amount) => `S/ ${amount.toFixed(2)}`;

function DrawerThumb({ item }) {
  if (item.image) {
    return <img src={item.image} alt="" loading="lazy" decoding="async" />;
  }
  const cell = item.cell ?? 0;
  const isDesktop = cell >= 6;
  const x = `${(cell % 3) * 50}%`;
  const y = isDesktop ? "50%" : cell < 3 ? "0%" : "100%";
  return (
    <span
      aria-hidden="true"
      className={`cd-sprite ${isDesktop ? "cd-sprite--desktop" : ""}`}
      style={{ "--cell-x": x, "--cell-y": y }}
    />
  );
}

export default function CartDrawer() {
  const { cart, cartTotal, cartCount, cartDrawerOpen, closeCartDrawer, updateQuantity, removeFromCart } = useShop();
  const saved = cart.reduce((total, item) => {
    const price = Number(item.price) || 0;
    const oldPrice = Number(item.old_price || item.oldPrice) || 0;
    return total + Math.max(0, oldPrice - price) * item.quantity;
  }, 0);
  const missing = Math.max(0, FREE_SHIPPING_FROM - cartTotal);

  useEffect(() => {
    if (!cartDrawerOpen) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && closeCartDrawer();
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("cart-drawer-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("cart-drawer-open");
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  return (
    <div
      className={`cart-drawer-layer ${cartDrawerOpen ? "is-open" : ""}`}
      aria-hidden={!cartDrawerOpen}
      style={{
        "--cd-sprite": `url(${categorySprite})`,
        "--cd-desktop-sprite": `url(${desktopSprite})`,
      }}
    >
      <button
        className="cart-drawer-backdrop"
        aria-label="Cerrar carrito"
        onClick={closeCartDrawer}
        tabIndex={cartDrawerOpen ? 0 : -1}
      />
      <aside
        className="cart-drawer cd-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Tu carrito"
        data-lenis-prevent
        inert={!cartDrawerOpen}
      >
        <header className="cd-header">
          <div className="cd-title">
            <ShoppingBag size={22} />
            <span>
              Tu carrito <small>({cartCount})</small>
            </span>
          </div>
          <button type="button" className="cd-close" onClick={closeCartDrawer} aria-label="Cerrar">
            <X size={20} />
          </button>
        </header>

        {cart.length ? (
          <>
            <div className={`cd-shipping ${missing ? "" : "is-free"}`}>
              <p aria-live="polite">
                {missing
                  ? <><Truck size={19} aria-hidden="true" /><span>Te faltan <b>{money(missing)}</b> para el envío gratis</span></>
                  : <><Check size={19} aria-hidden="true" /><b>Tu envío es gratis</b></>}
              </p>
              <div aria-hidden="true"><i style={{ width: `${Math.min(100, (cartTotal / FREE_SHIPPING_FROM) * 100)}%` }} /></div>
            </div>

            <div className="cd-items" data-lenis-prevent>
              {cart.map((item) => {
                const key = item.cartKey ?? item.id;
                const price = Number(item.price) || 0;
                const oldPrice = Number(item.old_price || item.oldPrice) || 0;
                const variant = [
                  item.selectedColor && `Color: ${item.selectedColor}`,
                  item.selectedSize && `Talla: ${item.selectedSize}`,
                ].filter(Boolean).join(", ");
                const link = {
                  to: `/producto/${encodeURIComponent(item.id)}`,
                  state: { product: item },
                  onClick: closeCartDrawer,
                };

                return (
                  <article className="cd-item" key={key}>
                    <Link className="cd-thumb" {...link} tabIndex={-1} aria-hidden="true">
                      <DrawerThumb item={item} />
                    </Link>
                    <div className="cd-info">
                      <div>
                        <Link className="cd-name" {...link}>{item.name}</Link>
                        {variant && <span className="cd-variant">{variant}</span>}
                      </div>
                      <div className="cd-row">
                        <div className="cd-qty">
                          <button
                            type="button"
                            aria-label={`${item.quantity > 1 ? "Reducir cantidad de" : "Eliminar"} ${item.name}`}
                            onClick={() => (item.quantity > 1 ? updateQuantity(key, item.quantity - 1) : removeFromCart(key))}
                          >
                            {item.quantity > 1 ? <Minus size={16} /> : <Trash2 size={16} />}
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button type="button" aria-label={`Aumentar cantidad de ${item.name}`} onClick={() => updateQuantity(key, item.quantity + 1)}>
                            <Plus size={16} />
                          </button>
                        </div>
                        <p className="cd-price">
                          {oldPrice > price && <del>{money(oldPrice * item.quantity)}</del>}
                          <b>{money(price * item.quantity)}</b>
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <footer className="cd-footer">
              {saved > 0 && <p className="cd-saved">Estás ahorrando <b>{money(saved)}</b></p>}
              <div className="cd-total">
                <span>Total{missing > 0 && <small>Sin contar el envío</small>}</span>
                <strong>{money(cartTotal)}</strong>
              </div>
              <Link className="cd-pay" to="/carrito" onClick={closeCartDrawer}>Continuar con la compra</Link>
              <p className="cd-note">Paga con tarjeta o Yape a través de Mercado Pago</p>
            </footer>
          </>
        ) : (
          <EmptyBag open={cartDrawerOpen} onNavigate={closeCartDrawer} />
        )}
      </aside>
    </div>
  );
}

