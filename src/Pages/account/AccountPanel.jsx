import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { supabase } from "../../utils/supabase";
import { getProductImages } from "../../utils/productImages";
import { openWhatsApp } from "../../utils/whatsapp";
import { isVisibleOrder, orderDate, orderProgress } from "../../utils/orderProgress";
import FavoriteItem from "../../components/FavoriteItem";
import OrderRoute from "../../components/OrderRoute";
import "../../components/Favorites.css";
import "./AccountPanel.css";

const money = (amount) => `S/ ${(Number(amount) || 0).toFixed(2)}`;
const plural = (count) => (count === 1 ? "1 producto" : `${count} productos`);

function OrderPhoto({ item, products }) {
  const image = getProductImages(products.get(String(item.id)))[0];
  return <span className="acc-photo">{image ? <img src={image} alt="" loading="lazy" /> : <ImageOff size={22} aria-hidden="true" />}</span>;
}

function Order({ order, products, defaultOpen }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const progress = orderProgress(order);
  const count = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  return (
    <details className="acc-order" open={defaultOpen}>
      <summary>
        <span className="acc-pile">{items.slice(0, 2).map((item, index) => <OrderPhoto key={index} item={item} products={products} />)}</span>
        <span className="acc-order-main">
          <strong>{orderDate(order.created_at)}</strong>
          <span><b className={progress.tone ? `is-${progress.tone}` : undefined}>{progress.label}</b> <small>{plural(count)}</small></span>
        </span>
        <strong className="acc-order-total">{money(order.total)}</strong>
      </summary>
      <div className="acc-order-body">
        {progress.text && <p>{progress.text}</p>}
        {progress.step < 3 && <OrderRoute step={progress.step} />}
        <ul className="acc-items">
          {items.map((item, index) => {
            const options = [item.selectedSize && `Talla ${item.selectedSize}`, item.selectedColor].filter(Boolean).join(", ");
            return (
              <li key={index}>
                <OrderPhoto item={item} products={products} />
                <span>
                  {products.has(String(item.id)) ? <Link to={`/producto/${encodeURIComponent(item.id)}`}>{item.name}</Link> : <b>{item.name}</b>}
                  <small>Cantidad: {item.quantity}{options && `. ${options}`}</small>
                </span>
                <strong>{money(item.price * item.quantity)}</strong>
              </li>
            );
          })}
        </ul>
        <p className="acc-sum"><span>Total</span><span>{money(order.total)}</span></p>
        <p className="acc-ref">Pedido {order.id} <button type="button" className="acc-link" onClick={openWhatsApp}>Consultar por WhatsApp</button></p>
      </div>
    </details>
  );
}

function Orders({ orders, status, onRetry, products }) {
  if (status === "loading") return <p className="acc-empty" role="status">Cargando tus pedidos…</p>;
  if (status === "error") {
    return (
      <div className="acc-empty" role="alert">
        <h3>No pudimos cargar tus pedidos</h3>
        <p>Revisa tu conexión y vuelve a intentarlo.</p>
        <button type="button" className="acc-button" onClick={onRetry}>Reintentar</button>
      </div>
    );
  }
  if (!orders.length) {
    return (
      <div className="acc-empty">
        <h3>Todavía no tienes pedidos</h3>
        <p>Cuando compres con tu cuenta, aquí verás cada pedido y su avance.</p>
        <p>¿Compraste sin iniciar sesión? <Link to="/seguir-pedido">Sigue tu pedido</Link></p>
        <Link className="acc-button" to="/categorias">Ver productos</Link>
      </div>
    );
  }
  return orders.map((order, index) => <Order key={order.id} order={order} products={products} defaultOpen={index === 0} />);
}

function Details({ user, name, onSendPasswordLink, isSendingLink }) {
  const { showToast } = useShop();
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const providers = user.app_metadata?.providers || [user.app_metadata?.provider];
  const usesGoogle = providers.includes("google");

  const saveName = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: draft.trim() } });
    setIsSaving(false);
    if (error) {
      showToast({ title: "No se guardó tu nombre", message: "Inténtalo nuevamente.", type: "error" });
      return;
    }
    setDraft(null);
    showToast({ title: "Nombre guardado", message: "Tus datos están al día.", type: "success" });
  };

  return (
    <dl className="acc-fields">
      <div>
        <dt>Nombre</dt>
        {draft === null ? (
          <>
            <dd>{name}{usesGoogle && <small>Viene de tu cuenta de Google</small>}</dd>
            {!usesGoogle && <dd><button type="button" className="acc-link" aria-label="Cambiar nombre" onClick={() => setDraft(name)}>Cambiar</button></dd>}
          </>
        ) : (
          <dd className="is-editing">
            <form onSubmit={saveName}>
              <input aria-label="Nombre" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={80} pattern=".*\S.*" title="Escribe tu nombre" autoComplete="name" autoFocus required />
              <button type="submit" className="acc-button" disabled={isSaving}>{isSaving ? "Guardando…" : "Guardar"}</button>
              <button type="button" className="acc-link" onClick={() => setDraft(null)}>Cancelar</button>
            </form>
          </dd>
        )}
      </div>
      <div>
        <dt>Correo</dt>
        <dd>{user.email}</dd>
      </div>
      <div>
        <dt>Contraseña</dt>
        {providers.includes("email") ? (
          <>
            <dd>Te enviamos un enlace al correo para cambiarla</dd>
            <dd><button type="button" className="acc-link" onClick={onSendPasswordLink} disabled={isSendingLink}>{isSendingLink ? "Enviando…" : "Enviar enlace"}</button></dd>
          </>
        ) : <dd>Entras con Google, no necesitas contraseña aquí</dd>}
      </div>
    </dl>
  );
}

// Cuenta con la sesión abierta: pedidos, favoritos y datos.
export default function AccountPanel({ user, name, onSignOut, isSigningOut, onSendPasswordLink, isSendingLink }) {
  const { favorites, customProducts } = useShop();
  const [tab, setTab] = useState("pedidos");
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const userId = user.id;
  const usesGoogle = Boolean(user.app_metadata?.providers?.includes("google"));

  const loadOrders = useCallback(async () => {
    // Trae a la cuenta lo que compró sin iniciar sesión con este mismo correo.
    if (usesGoogle) await supabase.rpc("claim_my_orders");
    // El filtro por usuario importa: una cuenta administradora puede leer los pedidos de todos.
    const { data, error } = await supabase
      .from("orders")
      .select("id, items, total, status, payment_status, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setOrders((data || []).filter(isVisibleOrder));
    setStatus(error ? "error" : "ready");
  }, [userId, usesGoogle]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const products = new Map(customProducts.map((product) => [String(product.id), product]));
  const tabs = [
    ["pedidos", "Pedidos", orders.length],
    ["favoritos", "Favoritos", favorites.length],
    ["datos", "Mis datos", 0],
  ];

  return (
    <section className="acc">
      <div className="acc-side">
        <h1>Hola, {name.split(" ")[0]}</h1>
        <p>{user.email}</p>
        <nav aria-label="Mi cuenta">
          {tabs.map(([key, label, count]) => (
            <button key={key} type="button" aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}>
              {label}{count > 0 && <span>{count}</span>}
            </button>
          ))}
          <button type="button" onClick={onSignOut} disabled={isSigningOut}>{isSigningOut ? "Cerrando…" : "Cerrar sesión"}</button>
        </nav>
      </div>

      <div className="acc-main">
        {tab === "pedidos" && (
          <>
            <h2>Tus pedidos</h2>
            <Orders orders={orders} status={status} products={products} onRetry={() => { setStatus("loading"); loadOrders(); }} />
          </>
        )}
        {tab === "favoritos" && (
          <>
            <h2>Tus favoritos</h2>
            {favorites.length ? (
              <div className="fav acc-favorites"><div className="fav-grid">{favorites.map((product) => <FavoriteItem key={product.id} product={product} />)}</div></div>
            ) : (
              <div className="acc-empty">
                <h3>Todavía no guardas productos</h3>
                <p>Toca el corazón de un producto para encontrarlo aquí.</p>
                <Link className="acc-button" to="/categorias">Ver productos</Link>
              </div>
            )}
          </>
        )}
        {tab === "datos" && (
          <>
            <h2>Mis datos</h2>
            <Details user={user} name={name} onSendPasswordLink={onSendPasswordLink} isSendingLink={isSendingLink} />
          </>
        )}
      </div>
    </section>
  );
}
