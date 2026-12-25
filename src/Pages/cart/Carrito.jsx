import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyBag from "../../components/EmptyBag";
import ReferencePhoto from "../../components/ReferencePhoto";
import { useShop } from "../../context/ShopContext";
import { allCatalogProducts } from "../../data/catalogProducts";
import { FREE_SHIPPING_FROM } from "../../utils/shipping";
import { isSupabaseConfigured } from "../../utils/supabase";
import yapeLogo from "../../assets/yape-logo.png";
import "./Carrito.css";

const money = (amount) => `S/ ${amount.toFixed(2)}`;
const priceOf = (product) => Number(product.price) || 0;
const oldPriceOf = (product) => Number(product.old_price || product.oldPrice) || 0;
const cleanName = (product) => product.name?.trim().toLocaleLowerCase("es");
const linkTo = (product) => ({ to: `/producto/${encodeURIComponent(product.id)}`, state: { product } });

function Photo({ product }) {
  return (
    <Link className="cart-photo" {...linkTo(product)} tabIndex={-1} aria-hidden="true">
      {product.image
        ? <img src={product.image} alt="" loading="lazy" decoding="async" />
        : <ReferencePhoto cell={product.cell} />}
    </Link>
  );
}

function CartRow({ product }) {
  const { updateQuantity, removeFromCart, showToast } = useShop();
  const key = product.cartKey ?? product.id;
  const { quantity } = product;
  const price = priceOf(product);
  const oldPrice = oldPriceOf(product);
  const variant = [
    product.selectedColor && `Color: ${product.selectedColor}`,
    product.selectedSize && `Talla: ${product.selectedSize}`,
  ].filter(Boolean).join(", ");

  const decrease = () => {
    if (quantity > 1) {
      updateQuantity(key, quantity - 1);
      return;
    }
    const undo = removeFromCart(key);
    showToast({ title: "Producto quitado", message: `${product.name} ya no está en tu carrito.`, product, undo });
  };

  return (
    <article className="cart-row">
      <Photo product={product} />
      <div className="cart-row-info">
        <h2><Link {...linkTo(product)}>{product.name}</Link></h2>
        {variant && <p>{variant}</p>}
        {quantity > 1 && <p>{money(price)} cada uno</p>}
        <div className="cart-qty">
          <button type="button" onClick={decrease} aria-label={`${quantity > 1 ? "Reducir cantidad de" : "Eliminar"} ${product.name}`}>
            {quantity > 1 ? <Minus size={17} /> : <Trash2 size={17} />}
          </button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" onClick={() => updateQuantity(key, quantity + 1)} aria-label={`Aumentar cantidad de ${product.name}`}>
            <Plus size={17} />
          </button>
        </div>
      </div>
      <p className="cart-row-price">
        <b>{money(price * quantity)}</b>
        {oldPrice > price && <del>{money(oldPrice * quantity)}</del>}
      </p>
    </article>
  );
}

function Suggestion({ product }) {
  const { addToCart, showToast } = useShop();
  const add = () => {
    addToCart(product, { silent: true });
    showToast({ title: "Agregado al carrito", message: product.name, type: "cart", product });
  };
  const needsOptions = product.preview || product.sizes?.length > 0;
  return (
    <article>
      <Photo product={product} />
      <h3><Link {...linkTo(product)}>{product.name}</Link></h3>
      <b>{money(priceOf(product))}</b>
      {needsOptions
        ? <Link className="cart-add" {...linkTo(product)}>Ver producto<ArrowRight size={17} aria-hidden="true" /></Link>
        : <button type="button" className="cart-add" onClick={add}><ShoppingBag size={17} aria-hidden="true" />Agregar</button>}
    </article>
  );
}

export default function Carrito() {
  const { cart, cartCount, cartTotal, clearCart, customProducts, showToast } = useShop();

  if (!cart.length) {
    return <section className="cart-page"><EmptyBag open /></section>;
  }

  const beforeDiscount = cart.reduce((sum, item) => sum + Math.max(priceOf(item), oldPriceOf(item)) * item.quantity, 0);
  const saved = Math.max(0, beforeDiscount - cartTotal);
  const missing = Math.max(0, FREE_SHIPPING_FROM - cartTotal);

  const inventory = customProducts.filter((product) => product.is_active !== false && (product.stock == null || Number(product.stock) > 0));
  const source = inventory.length || isSupabaseConfigured ? inventory : allCatalogProducts;
  const names = new Set(cart.map(cleanName));
  const ids = new Set(cart.map((item) => String(item.id)));
  const suggestions = source.filter((product) => !names.has(cleanName(product)) && !ids.has(String(product.id))).slice(0, 4);

  const emptyCart = () => {
    const undo = clearCart();
    showToast({ title: "Carrito vaciado", message: "Quitamos todos los productos.", undo });
  };

  return (
    <section className="cart-page">
      <header className="cart-head">
        <h1>Tu carrito</h1>
        <p>{cartCount} {cartCount === 1 ? "producto" : "productos"}</p>
        <button type="button" onClick={emptyCart}><Trash2 size={17} aria-hidden="true" />Vaciar carrito</button>
      </header>

      <div className="cart-columns">
        <div>
          <div className={`cart-shipping ${missing ? "" : "is-free"}`}>
            <p aria-live="polite">
              {missing
                ? <><Truck size={20} aria-hidden="true" /><span>Te faltan <b>{money(missing)}</b> para el envío gratis</span></>
                : <><Check size={20} aria-hidden="true" /><b>Tu envío es gratis</b></>}
            </p>
            <div aria-hidden="true"><i style={{ width: `${Math.min(100, (cartTotal / FREE_SHIPPING_FROM) * 100)}%` }} /></div>
          </div>
          {cart.map((product) => <CartRow key={product.cartKey ?? product.id} product={product} />)}
        </div>

        <aside className="cart-resume" aria-labelledby="cart-resume-title">
          <h2 id="cart-resume-title">Resumen</h2>
          <dl>
            <div><dt>Productos</dt><dd>{money(beforeDiscount)}</dd></div>
            {saved > 0 && <div className="cart-saved"><dt>Tu ahorro</dt><dd>−{money(saved)}</dd></div>}
            <div><dt>Envío</dt><dd>{missing ? "Por confirmar" : "Gratis"}</dd></div>
            <div className="cart-sum"><dt>Total{missing > 0 && <small>Sin contar el envío</small>}</dt><dd>{money(cartTotal)}</dd></div>
          </dl>
          <Link className="cart-pay" to="/checkout">Continuar con la compra</Link>
          <p className="cart-how"><img src={yapeLogo} alt="" />Paga con tarjeta o Yape a través de Mercado Pago</p>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section className="cart-more" aria-labelledby="cart-more-title">
          <h2 id="cart-more-title">También te puede gustar</h2>
          <div>{suggestions.map((product) => <Suggestion key={product.id} product={product} />)}</div>
        </section>
      )}

      {/* En celular y tablet, el total y el botón quedan siempre a la vista. */}
      <div className="cart-bar">
        <p><small>Total</small><b>{money(cartTotal)}</b></p>
        <Link className="cart-pay" to="/checkout">Continuar</Link>
      </div>
    </section>
  );
}
