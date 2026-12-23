import { useState } from "react";
import { AlertCircle, ArrowLeft, Mail, MapPin, Phone, RefreshCw } from "lucide-react";
import { useShop } from "../../context/ShopContext";

const STATUS = { pending: "Por preparar", contacted: "Contactado", completed: "Completado", cancelled: "Cancelado" };
const NEXT = { pending: ["contacted", "Marcar contactado"], contacted: ["completed", "Marcar completado"] };
const EMPTY = {
  pending: "No tienes pedidos por preparar.",
  contacted: "Aquí verás los pedidos con el cliente ya avisado.",
  completed: "Aquí verás los pedidos entregados.",
  cancelled: "No hay pedidos cancelados.",
};
const PAGE = 10;

const soles = (amount) => `S/ ${Number(amount).toFixed(2)}`;
const units = (count) => `${count} ${count === 1 ? "unidad" : "unidades"}`;
const formatDate = (value, options) => new Intl.DateTimeFormat("es-PE", options).format(new Date(value));

function Thumb({ src, className = "" }) {
  return <span className={`panel-thumb ${className}`}>{src && <img src={src} alt="" loading="lazy" onError={(event) => event.currentTarget.remove()} />}</span>;
}

function OrderCard({ order, imageOf, onOpen, onStatus, busy }) {
  const shown = order.items.slice(0, 4);
  const next = NEXT[order.status];
  return (
    <article className="board-card">
      <button type="button" className="board-open" onClick={() => onOpen(order.id)}>
        <strong>{order.customer.name}</strong>
        <small>{order.shipping.district}, {order.shipping.department}</small>
        <span className="board-thumbs">
          {shown.map((item, index) => <Thumb key={index} src={imageOf(item.id)} />)}
          {order.items.length > shown.length && <small>y {order.items.length - shown.length} más</small>}
        </span>
        <span className="board-line">
          <b>{soles(order.total)}</b>
          <small>{formatDate(order.createdAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>
        </span>
        {order.stock_issue && <span className="panel-warning">Revisa el stock antes de enviar</span>}
      </button>
      {next && <button type="button" className="panel-btn" disabled={busy} onClick={() => onStatus(order, next[0])}>{next[1]}</button>}
    </article>
  );
}

function OrderDetail({ order, imageOf, onBack, onStatus, busy }) {
  const next = NEXT[order.status];
  return (
    <article className="order-detail">
      <button type="button" className="panel-link" onClick={onBack}><ArrowLeft size={18} /> Volver a pedidos</button>
      <header>
        <div>
          <h1>{order.customer.name}</h1>
          <p>{order.id}, {formatDate(order.createdAt, { dateStyle: "long", timeStyle: "short" })}</p>
        </div>
        <span className={`panel-status is-${order.status}`}>{STATUS[order.status] || order.status}</span>
      </header>
      <ul className="order-contact">
        <li><Phone size={18} /><a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a></li>
        <li><Mail size={18} /><a href={`mailto:${order.customer.email}`}>{order.customer.email}</a></li>
        <li><MapPin size={18} /><span>{order.shipping.address}<br />{order.shipping.district}, {order.shipping.city}, {order.shipping.department}</span></li>
      </ul>
      {order.stock_issue && <p className="panel-warning"><strong>Revisa el stock antes de enviar.</strong> {order.stock_issue}</p>}
      <h2>Qué debes preparar</h2>
      <ul className="order-items">
        {order.items.map((item, index) => (
          <li key={index}>
            <Thumb src={imageOf(item.id)} className="is-large" />
            <span>
              <strong>{item.name}</strong>
              <small>{[units(item.quantity), item.selectedSize && `talla ${item.selectedSize}`, item.selectedColor && `color ${item.selectedColor}`].filter(Boolean).join(", ")}</small>
            </span>
            <b>{soles(item.price * item.quantity)}</b>
          </li>
        ))}
      </ul>
      <p className="order-total"><span>Total pagado</span><strong>{soles(order.total)}</strong></p>
      <div className="order-actions">
        {next && <button type="button" className="panel-btn" disabled={busy} onClick={() => onStatus(order, next[0])}>{next[1]}</button>}
        <label>Cambiar estado
          <select value={order.status} disabled={busy} onChange={(event) => onStatus(order, event.target.value)}>
            {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
    </article>
  );
}

export default function OrdersBoard({ orders, unconfirmedCount, selectedId, onSelect }) {
  const { customProducts, updateOrderStatus, refreshOrders, isOrdersLoading, showToast } = useShop();
  const [column, setColumn] = useState("pending");
  const [showCancelled, setShowCancelled] = useState(false);
  const [limits, setLimits] = useState({});
  const [busyId, setBusyId] = useState(null);

  const imageOf = (id) => customProducts.find((product) => String(product.id) === String(id))?.image;
  const inStatus = (status) => orders.filter((order) => order.status === status);

  const changeStatus = async (order, status) => {
    if (status === "cancelled" && !window.confirm(`¿Cancelar el pedido de ${order.customer.name}? Esto no devuelve el dinero ni repone el stock.`)) return;
    setBusyId(order.id);
    const saved = await updateOrderStatus(order.id, status);
    setBusyId(null);
    showToast(saved
      ? { title: `Pedido ${STATUS[status].toLowerCase()}`, message: order.customer.name, type: "success" }
      : { title: "No se guardó el cambio", message: "Revisa tu conexión e inténtalo de nuevo.", type: "error" });
  };

  const selected = selectedId && orders.find((order) => order.id === selectedId);
  if (selected) {
    return <OrderDetail order={selected} imageOf={imageOf} onBack={() => onSelect(null)} onStatus={changeStatus} busy={busyId === selected.id} />;
  }

  const renderColumn = (status) => {
    const list = inStatus(status);
    const limit = limits[status] || PAGE;
    return (
      <section key={status} className={`board-column${column === status ? " is-current" : ""}`}>
        <h2>{STATUS[status]} <span>{list.length}</span></h2>
        {list.length === 0 && <p>{EMPTY[status]}</p>}
        {list.slice(0, limit).map((order) => (
          <OrderCard key={order.id} order={order} imageOf={imageOf} onOpen={onSelect} onStatus={changeStatus} busy={busyId === order.id} />
        ))}
        {list.length > limit && <button type="button" className="panel-link" onClick={() => setLimits({ ...limits, [status]: limit + PAGE })}>Ver más pedidos</button>}
      </section>
    );
  };

  const cancelled = inStatus("cancelled").length;
  return (
    <>
      <div className="panel-head">
        <div>
          <h1>Pedidos</h1>
          <p>Aquí solo aparecen los que ya están pagados.</p>
        </div>
        <button type="button" className="panel-btn is-quiet" onClick={refreshOrders} disabled={isOrdersLoading}>
          <RefreshCw size={17} className={isOrdersLoading ? "spin" : ""} /> Actualizar
        </button>
      </div>
      {unconfirmedCount > 0 && (
        <p className="panel-note"><AlertCircle size={18} />{unconfirmedCount === 1 ? "Hay 1 pedido sin pago aprobado. No lo prepares." : `Hay ${unconfirmedCount} pedidos sin pago aprobado. No los prepares.`}</p>
      )}
      <div className="board-tabs">
        {Object.entries(STATUS).map(([status, label]) => (
          <button key={status} type="button" aria-pressed={column === status} onClick={() => setColumn(status)}>{label} <span>{inStatus(status).length}</span></button>
        ))}
      </div>
      <div className={`board${showCancelled ? " has-cancelled" : ""}`}>
        {["pending", "contacted", "completed", "cancelled"].map(renderColumn)}
      </div>
      {cancelled > 0 && (
        <button type="button" className="panel-link board-cancelled" aria-expanded={showCancelled} onClick={() => setShowCancelled(!showCancelled)}>
          {showCancelled ? "Ocultar cancelados" : `Ver cancelados (${cancelled})`}
        </button>
      )}
    </>
  );
}
