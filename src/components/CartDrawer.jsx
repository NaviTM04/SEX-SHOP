import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Info,
  Landmark,
  LockKeyhole,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import plinLogo from "../assets/plin-logo.png";
import categorySprite from "../assets/home-product-sprite.png";
import desktopSprite from "../assets/home-desktop-products.png";
import "../CartDrawerStorefront.css";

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

function EmptyCartIllustration() {
  return (
    <svg
      className="cd-empty-illustration"
      viewBox="0 0 260 260"
      role="img"
      aria-label="Bolsa de compra con un corazón y una prenda"
    >
      <circle cx="130" cy="130" r="112" fill="#fff3f5" />
      <path
        d="M96 91V70a34 34 0 0 1 68 0v21"
        fill="none"
        stroke="#b5122f"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <path
        d="M77 91h106l12 105a15 15 0 0 1-15 17H80a15 15 0 0 1-15-17L77 91Z"
        fill="#fff"
        stroke="#b5122f"
        strokeLinejoin="round"
        strokeWidth="8"
      />
      <path
        d="M130 157s-22-13-22-29a13 13 0 0 1 22-9 13 13 0 0 1 22 9c0 16-22 29-22 29Z"
        fill="none"
        stroke="#b5122f"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="6"
      />
      <path
        d="m157 163 18-15 25 18-12 14-14-7-7 24-19-1-5-19-16 8-12-15 20-15 12 8Z"
        fill="#b5122f"
        stroke="#94102a"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path
        d="m151 164 11 6 11-6m-20 13 10 6 11-6m-18 12 8 5 9-5"
        fill="none"
        stroke="#ffdce3"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <path d="M46 126l4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Zm165-65 4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Z" fill="#d2a044" />
    </svg>
  );
}

export default function CartDrawer() {
  // Separamos el precio de lista del ahorro para mostrar el resumen sin cupones.
  const { cart, cartTotal, cartCount, cartDrawerOpen, closeCartDrawer, updateQuantity, removeFromCart } = useShop();
  const cartSubtotal = cart.reduce((total, item) => {
    const price = Number(item.price) || 0;
    const oldPrice = Number(item.old_price || item.oldPrice) || 0;
    return total + Math.max(price, oldPrice) * item.quantity;
  }, 0);
  const cartDiscount = Math.max(0, cartSubtotal - cartTotal);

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
            <div className="cd-items" data-lenis-prevent>
              {cart.map((item) => {
                const oldPrice = Number(item.old_price || item.oldPrice || 0);
                const price = Number(item.price) || 0;
                const itemTotal = price * item.quantity;
                const itemOldTotal = oldPrice > price ? oldPrice * item.quantity : 0;
                const discount =
                  item.discountPct ||
                  (oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0);
                const variantText = [
                  item.selectedColor ? `Color: ${item.selectedColor}` : null,
                  item.selectedSize ? `Talla: ${item.selectedSize}` : null,
                ]
                  .filter(Boolean)
                  .join("  |  ");

                return (
                  <article className="cd-item" key={item.cartKey ?? item.id}>
                    <Link
                      className="cd-thumb"
                      to={`/producto/${encodeURIComponent(item.id)}`}
                      state={{ product: item }}
                      onClick={closeCartDrawer}
                      aria-label={`Ver ${item.name}`}
                    >
                      <DrawerThumb item={item} />
                      {discount > 0 && <span className="cd-discount-badge">-{discount}%</span>}
                    </Link>

                    <div className="cd-info">
                      <div className="cd-info-top">
                        <strong>
                          <Link
                            to={`/producto/${encodeURIComponent(item.id)}`}
                            state={{ product: item }}
                            onClick={closeCartDrawer}
                          >
                            {item.name}
                          </Link>
                        </strong>
                        <button
                          type="button"
                          className="cd-trash"
                          aria-label="Eliminar producto"
                          onClick={() => removeFromCart(item.cartKey ?? item.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      {variantText && <span className="cd-variant">{variantText}</span>}

                      <div className="cd-price-row">
                        <b>S/ {itemTotal.toFixed(2)}</b>
                        {itemOldTotal > 0 && <del>S/ {itemOldTotal.toFixed(2)}</del>}
                      </div>

                      <div className="cd-qty">
                        <button
                          type="button"
                          aria-label="Reducir cantidad"
                          onClick={() =>
                            item.quantity > 1
                              ? updateQuantity(item.cartKey ?? item.id, item.quantity - 1)
                              : removeFromCart(item.cartKey ?? item.id)
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Aumentar cantidad"
                          onClick={() => updateQuantity(item.cartKey ?? item.id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <footer className="cd-footer">
              <div className="cd-summary-card">
                <div className="cd-summary-row">
                  <span>
                    Subtotal <small>({cartCount} {cartCount === 1 ? "producto" : "productos"})</small>
                  </span>
                  <strong>S/ {cartSubtotal.toFixed(2)}</strong>
                </div>
                {cartDiscount > 0 && (
                  <div className="cd-summary-row cd-discount-row">
                    <span>Descuento</span>
                    <strong>- S/ {cartDiscount.toFixed(2)}</strong>
                  </div>
                )}
                <div className="cd-summary-row cd-shipping-row">
                  <span>
                    Envío <Info size={13} />
                  </span>
                  <small>{cartTotal >= 150 ? "Gratis" : "Por confirmar"}</small>
                </div>

                <div className="cd-total-row">
                  <span>{cartTotal >= 150 ? "Total" : "Subtotal de productos"}</span>
                  <strong>S/ {cartTotal.toFixed(2)}</strong>
                </div>
              </div>

              <div className="cd-payments" aria-label="Métodos de pago">
                <span className="cd-payments-label">Métodos de pago</span>
                <div className="cd-payments-grid">
                  <div className="cd-pay-box">
                    <CreditCard size={18} />
                    <span>Tarjetas</span>
                  </div>
                  <div className="cd-pay-box cd-pay-yape">
                    <img
                      loading="lazy"
                      decoding="async"
                      src="https://www.yape.com.pe/images/components/component-25/logo.png"
                      alt="Yape"
                      onError={(e) => e.currentTarget.parentElement.classList.add("is-fallback")}
                    />
                    <span>Yape</span>
                  </div>
                  <div className="cd-pay-box">
                    <img src={plinLogo} alt="Plin" />
                    <span>Plin</span>
                  </div>
                  <div className="cd-pay-box">
                    <Landmark size={18} />
                    <span>Transferencia</span>
                  </div>
                </div>
              </div>

              <Link className="cd-btn-primary" to="/carrito" onClick={closeCartDrawer}>
                <LockKeyhole size={16} />
                Ver carrito y continuar
                <ArrowRight size={16} />
              </Link>

              <button type="button" className="cd-btn-secondary" onClick={closeCartDrawer}>
                <ArrowLeft size={16} />
                Seguir comprando
              </button>

              <div className="cd-trust-bar">
                <div>
                  <ShieldCheck size={19} />
                  <span>
                    <strong>Compra 100% segura</strong>
                    Tus datos están protegidos
                  </span>
                </div>
                <div>
                  <Truck size={19} />
                  <span>
                    <strong>Envíos a todo el Perú</strong>
                    Rápido y discreto
                  </span>
                </div>
                <div>
                  <Package size={19} />
                  <span>
                    <strong>Empaque discreto</strong>
                    Sin etiquetas
                  </span>
                </div>
              </div>
            </footer>
          </>
        ) : (
          <div className="cart-drawer-empty cd-empty">
            <div className="cd-empty-art">
              <EmptyCartIllustration />
            </div>
            <h3>Tu carrito está vacío</h3>
            <p>Explora la tienda y encuentra algo especial.</p>
            <button type="button" onClick={closeCartDrawer}>
              <ShoppingBag size={23} />
              Explorar productos
              <ArrowRight size={23} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
