import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShieldCheck,
  Tag,
  Truck,
  CreditCard,
  Headphones,
  Package,
  Star,
  Heart,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { allCatalogProducts } from "../../data/catalogProducts";
import { isSupabaseConfigured } from "../../utils/supabase";
import yapeLogo from "../../assets/yape-logo.png";
import categorySprite from "../../assets/home-product-sprite.webp";
import desktopSprite from "../../assets/home-desktop-products.webp";
import "./Carrito.css";

function CartProductImage({ product }) {
  if (product.image) return <img src={product.image} alt="" loading="lazy" decoding="async" />;
  if (!Number.isInteger(product.cell)) return <ShoppingBag size={32} aria-hidden="true" />;
  const desktop = product.cell >= 6;
  return <span className="cart-product-art" aria-hidden="true" style={{
    backgroundImage: `url(${desktop ? desktopSprite : categorySprite})`,
    backgroundSize: desktop ? "300% 100%" : "300% 200%",
    backgroundPosition: `${(product.cell % 3) * 50}% ${!desktop && product.cell >= 3 ? 100 : 0}%`,
  }} />;
}

function Carrito() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
    showToast,
    customProducts,
    toggleFavorite,
    isFavorite,
    addToCart,
  } = useShop();
  const navigate = useNavigate();

  const handleDecrease = (product) => {
    if (product.quantity > 1) {
      updateQuantity(product.cartKey ?? product.id, product.quantity - 1);
    }
  };

  const handleIncrease = (product) => {
    updateQuantity(product.cartKey ?? product.id, product.quantity + 1);
  };

  const handleRemove = (product) => {
    removeFromCart(product.cartKey ?? product.id);
    showToast({
      title: "Producto removido",
      message: `${product.name} fue retirado del carrito.`,
      type: "info",
    });
  };

  const handleClearCart = () => {
    clearCart();
    showToast({
      title: "Carrito vaciado",
      message: "Se eliminaron todos los productos de tu carrito.",
      type: "info",
    });
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  const inventory = customProducts.filter((product) => product.is_active !== false && (product.stock == null || Number(product.stock) > 0));
  const recommendationSource = inventory.length || isSupabaseConfigured ? inventory : allCatalogProducts;
  const cartNames = new Set(cart.map((item) => item.name?.trim().toLocaleLowerCase("es")));
  const recommendedProducts = recommendationSource
    .filter((product) => !cartNames.has(product.name?.trim().toLocaleLowerCase("es")) && !cart.some((item) => String(item.id) === String(product.id)))
    .slice(0, 4);
  const cartSubtotal = cart.reduce((total, product) => {
    const price = Number(product.price) || 0;
    const oldPrice = Number(product.oldPrice || product.old_price) || 0;
    return total + Math.max(price, oldPrice) * product.quantity;
  }, 0);
  const cartDiscount = Math.max(0, cartSubtotal - cartTotal);

  return (
    <section className="cart-page">
      <div className="cart-banner">
        <div>
          <span>TU EXPERIENCIA DE COMPRA</span>
          <h1>Carrito de compras</h1>
          <p>
            Revisa tus productos y prepara tu próxima compra.
          </p>
        </div>

        <ShoppingBag className="cart-banner-icon" />
      </div>

      <div className="cart-container">
        <div className="cart-breadcrumb">
          <Link to="/">Inicio</Link>
          <span>/</span>
          <strong>Mi carrito</strong>
        </div>

        <div className="cart-heading">
          <div>
            <span>RESUMEN DE TU SELECCIÓN</span>
               <h2>Tu carrito</h2>
          </div>

          <strong>{cartCount} {cartCount === 1 ? "producto" : "productos"}</strong>
        </div>

        {cart.length > 0 ? (
          <>
            <div className="cart-layout">
            <div className="cart-products-section">
              <div className="cart-products-header">
                <span>Productos seleccionados</span>

                <button
                  className="cart-clear-button"
                  onClick={handleClearCart}
                >
                  <Trash2 size={16} />
                  Vaciar carrito
                </button>
              </div>

              <div className="cart-products-list">
                {cart.map((product) => (
                  <article className="cart-product" key={product.cartKey ?? product.id}>
                      <Link className="cart-product-image" to={`/producto/${encodeURIComponent(product.id)}`} state={{ product }} aria-label={`Ver ${product.name}`}>
                        <CartProductImage product={product} />
                        {Number(product.oldPrice || product.old_price) > Number(product.price) && (
                          <span className="cart-product-discount">
                            -{Math.round((1 - Number(product.price) / Number(product.oldPrice || product.old_price)) * 100)}%
                          </span>
                        )}
                      </Link>

                    <div className="cart-product-info">
                      <span className="cart-product-category">
                        {product.category || "Producto"}
                      </span>

                      <h3><Link to={`/producto/${product.id}`}>{product.name}</Link></h3>

                      {product.selectedSize && <p className="cart-product-variant">Talla: {product.selectedSize}</p>}
                      <div className="cart-product-prices">
                        <strong>
                          S/ {Number(product.price).toFixed(2)}
                        </strong>

                        {Number(product.old_price ?? product.oldPrice) > Number(product.price) && (
                          <del>
                            S/ {Number(product.old_price ?? product.oldPrice).toFixed(2)}
                          </del>
                        )}
                      </div>

                      <button
                        className="cart-remove-mobile"
                        onClick={() => handleRemove(product)}
                      >
                        <Trash2 size={15} />
                        Eliminar
                      </button>
                    </div>

                    <div className="cart-product-actions">
                      <div className="cart-quantity">
                        <button
                          onClick={() => handleDecrease(product)}
                          disabled={product.quantity <= 1}
                          aria-label="Disminuir cantidad"
                        >
                          <Minus size={15} />
                        </button>

                        <span aria-live="polite" aria-label={`${product.quantity} unidades`}>{product.quantity}</span>

                        <button
                          onClick={() => handleIncrease(product)}
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <strong className="cart-product-subtotal">
                        S/ {(product.price * product.quantity).toFixed(2)}
                      </strong>

                      <button
                        className="cart-remove-button"
                        onClick={() => handleRemove(product)}
                        aria-label="Eliminar producto"
                        title="Eliminar producto"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <Link to="/" className="cart-continue-shopping">
                <ArrowLeft size={17} />
                Seguir comprando
              </Link>
            </div>

            <aside className="cart-summary">
              <h3>Resumen de compra</h3>

              <div className="cart-summary-details">
              <div className="cart-summary-row">
                <span>Subtotal <small>({cartCount} {cartCount === 1 ? "producto" : "productos"})</small></span>
                <strong>S/ {cartSubtotal.toFixed(2)}</strong>
              </div>

              {cartDiscount > 0 && <div className="cart-summary-row cart-discount-row">
                <span>Descuento</span>
                <strong>- S/ {cartDiscount.toFixed(2)}</strong>
              </div>}

              <div className="cart-summary-row">
                <span>Envío</span>
                  <strong className="cart-shipping-pending">
                    {cartTotal >= 150 ? "Gratis" : "Por calcular"}
                </strong>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-total-row">
                <span>{cartTotal >= 150 ? "Total" : "Subtotal de productos"}</span>
                <strong>S/ {cartTotal.toFixed(2)}</strong>
              </div>

              <p className="cart-shipping-note">
                 {cartTotal >= 150
                   ? "Tu pedido califica para envío gratis."
                   : "Envío gratis en compras desde S/ 150."}
              </p>
              </div>

              <div className="cart-mobile-payments" aria-label="Métodos de pago">
                <h4>Métodos de pago</h4>
                <div className="cart-mobile-payment-grid">
                  <div><CreditCard size={25} /><span>Tarjetas</span></div>
                  <div className="cart-mobile-yape"><img src={yapeLogo} alt="Yape" /><span>Yape</span></div>
                  <div className="cart-mobile-mp"><ShieldCheck size={25} /><span>Mercado Pago</span></div>
                </div>
              </div>

              <button
                className="cart-checkout-button"
                onClick={handleCheckout}
              >
                Continuar con la compra
                <ShoppingBag size={18} />
              </button>

              <Link to="/" className="cart-mobile-continue"><ArrowLeft size={18} /> Seguir comprando</Link>

              <div className="cart-security">
                <ShieldCheck size={20} />
                <span>Compra segura y atención personalizada.</span>
              </div>

              <div className="cart-summary-benefit">
                <Tag size={17} />
                <span>¡Gracias por elegir nuestra tienda!</span>
              </div>
            </aside>
            </div>

            <div className="cart-benefits" aria-label="Beneficios de compra">
            <div><ShieldCheck size={23} /><span><strong>Compra 100% segura</strong><small>Tus datos protegidos</small></span></div>
            <div><Truck size={23} /><span><strong>Envíos a todo el Perú</strong><small>Rápido y discreto</small></span></div>
            <div><Package size={23} /><span><strong>Empaque discreto</strong><small>Sin etiquetas</small></span></div>
            <div><Headphones size={23} /><span><strong>Atención personalizada</strong><small>Estamos para ayudarte</small></span></div>
            </div>

            {recommendedProducts.length > 0 && (
            <section className="cart-recommendations" aria-labelledby="cart-recommendations-title">
              <div className="cart-recommendations-heading">
                <h2 id="cart-recommendations-title">También te puede interesar</h2>
                <Link to="/ofertas">Ver más →</Link>
              </div>
              <div className="cart-recommendations-grid">
                {recommendedProducts.map((product) => {
                  const destination = `/producto/${encodeURIComponent(product.id)}`;
                  const state = { product };
                  const saved = isFavorite(product.id);
                  const needsDetails = product.preview || product.sizes?.length > 0;
                  return (
                    <article className="cart-recommendation-card" key={product.id}>
                      <Link to={destination} state={state} className="cart-recommendation-image" aria-label={`Ver ${product.name}`}>
                        <div className="cart-recommendation-art"><CartProductImage product={product} /></div>
                        {Number(product.old_price) > Number(product.price) && <span>-{Math.round((1 - product.price / product.old_price) * 100)}%</span>}
                      </Link>
                      <button type="button" className={`cart-recommendation-favorite${saved ? " is-active" : ""}`}
                        onClick={() => toggleFavorite(product)} aria-label={`Guardar ${product.name} en favoritos`} aria-pressed={saved}>
                        <Heart size={18} fill={saved ? "currentColor" : "none"} />
                      </button>
                      <div className="cart-recommendation-info">
                        <h3><Link to={destination} state={state}>{product.name}</Link></h3>
                        {!product.preview && Number(product.rating) > 0 && Number(product.reviews) > 0 && <div><Star size={13} fill="currentColor" aria-hidden="true" /> {Number(product.rating).toFixed(1)} · {Number(product.reviews)} reseñas</div>}
                        <strong>S/ {Number(product.price).toFixed(2)}</strong>
                      </div>
                      {needsDetails ? <Link to={destination} state={state} className="cart-recommendation-add">Ver producto</Link> : (
                        <button type="button" className="cart-recommendation-add" onClick={() => addToCart(product)}><ShoppingBag size={15} /> Agregar al carrito</button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
            )}
          </>
        ) : (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={42} />
            </div>

            <h3>Tu carrito está vacío</h3>

            <p>
              Todavía no has agregado productos. Explora nuestra colección
              y encuentra algo que te guste.
            </p>

            <Link to="/" className="cart-empty-button">
              Explorar productos
              <ArrowLeft size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default Carrito;
