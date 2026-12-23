import { useCallback, useEffect, useState } from "react";
import { BookOpen, ClipboardList, LogOut, Package, Settings, Store } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { isSupabaseConfigured, saveFooterLogo, supabase } from "../../utils/supabase";
import { useShop } from "../../context/ShopContext";
import AdminLogin from "./AdminLogin";
import ClaimsPanel from "./ClaimsPanel";
import MfaPanel from "./MfaPanel";
import OrdersBoard from "./OrdersBoard";
import PasswordPanel from "./PasswordPanel";
import ProductsPanel from "./ProductsPanel";
import "./AdminOverview.css";

const SECTIONS = [
  ["pedidos", "Pedidos", ClipboardList],
  ["productos", "Productos", Package],
  ["reclamos", "Reclamos", BookOpen],
  ["ajustes", "Ajustes", Settings],
];

function LogoPanel({ showToast }) {
  const [saving, setSaving] = useState(false);
  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setSaving(true);
    try {
      await saveFooterLogo(file);
      showToast({ title: "Logo del pie actualizado", type: "success" });
    } catch (error) {
      showToast({ title: "No se pudo actualizar el logo", message: error.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="panel-box">
      <div>
        <h2>Logo del pie de página</h2>
        <p>Usa una imagen PNG de hasta 5 MB.</p>
      </div>
      <label className="panel-file">{saving ? "Subiendo…" : "Elegir imagen"}
        <input type="file" accept="image/png" disabled={saving} onChange={upload} />
      </label>
    </section>
  );
}

export default function AdminDashboard() {
  const { showToast, orders, refreshOrders } = useShop();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pendingClaims, setPendingClaims] = useState(0);
  const [params, setParams] = useSearchParams();

  const requested = params.get("seccion");
  const section = SECTIONS.some(([id]) => id === requested) ? requested : "pedidos";
  const orderId = params.get("pedido");
  const editing = params.get("editar");

  useEffect(() => { if (isAuthenticated) refreshOrders(); }, [isAuthenticated, refreshOrders]);
  useEffect(() => { window.scrollTo(0, 0); }, [section, orderId, editing]);

  useEffect(() => {
    if (!isAuthenticated || !supabase) return;
    supabase.from("claims").select("id", { count: "exact", head: true }).is("responded_at", null)
      .then(({ count }) => setPendingClaims(count || 0));
  }, [isAuthenticated]);

  const selectOrder = useCallback((id) => setParams(id ? { seccion: "pedidos", pedido: id } : { seccion: "pedidos" }), [setParams]);

  const editProduct = (id) => setParams(id ? { seccion: "productos", editar: id } : { seccion: "productos" });

  const logout = () => {
    supabase?.auth.signOut();
    setIsAuthenticated(false);
    showToast({ title: "Sesión cerrada", message: "Saliste del panel.", type: "info" });
  };

  if (!isAuthenticated) return <AdminLogin onLogin={setIsAuthenticated} />;

  // Solo se preparan los pagados: los demás quedan guardados, pero fuera del tablero.
  const paidOrders = orders.filter((order) => order.payment_status === "paid");
  const badges = { pedidos: paidOrders.filter((order) => order.status === "pending").length, reclamos: pendingClaims };
  const exits = (
    <div className="panel-exits">
      <Link to="/" target="_blank"><Store size={19} /> Ver tienda</Link>
      <button type="button" onClick={logout}><LogOut size={19} /> Salir</button>
    </div>
  );

  return (
    <div className="panel">
      <header className="panel-top">
        <strong>Osadía</strong>
        <nav aria-label="Secciones del panel">
          {SECTIONS.map(([id, label, Icon]) => (
            <button key={id} type="button" aria-current={section === id ? "page" : undefined} onClick={() => setParams({ seccion: id })}>
              <Icon size={20} /> {label}
              {badges[id] > 0 && <span className="panel-badge">{badges[id]}<span className="panel-hidden"> por atender</span></span>}
            </button>
          ))}
        </nav>
        {exits}
      </header>
      <div className="panel-body">
        {!isSupabaseConfigured && <p className="panel-note">La tienda no está conectada a Supabase: los cambios solo se guardan en este navegador.</p>}
        {section === "pedidos" && <OrdersBoard orders={paidOrders} unconfirmedCount={orders.length - paidOrders.length} selectedId={orderId} onSelect={selectOrder} />}
        {section === "productos" && <ProductsPanel editing={editing} onEdit={editProduct} />}
        {section === "reclamos" && <ClaimsPanel onPending={setPendingClaims} />}
        {section === "ajustes" && (
          <>
            <div className="panel-head"><h1>Ajustes</h1></div>
            <MfaPanel showToast={showToast} />
            <PasswordPanel showToast={showToast} />
            <LogoPanel showToast={showToast} />
            {exits}
          </>
        )}
      </div>
    </div>
  );
}
