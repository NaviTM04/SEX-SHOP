import { useEffect, useState, useMemo } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Eye, 
  LogOut, 
  Lock,
  Layers, 
  AlertCircle,
  PackageCheck,
  Sparkles,
  RefreshCw,
  ClipboardList,
  Clock3,
  CheckCircle2
} from "lucide-react";
import { Link } from "react-router-dom";
import { CATALOG_CATEGORIES, isSupabaseConfigured, saveFooterLogo, supabase } from "../../utils/supabase";
import "./AdminOverview.css";
import ProductFormModal from "./ProductFormModal";
import AdminLogin from "./AdminLogin";
import ClaimsPanel from "./ClaimsPanel";
import PasswordPanel from "./PasswordPanel";
import { useShop } from "../../context/ShopContext";

export default function AdminDashboard() {
  const { showToast, customProducts, addCustomProduct, updateCustomProduct, deleteCustomProduct, refreshProducts, isProductsLoading, orders, updateOrderStatus, refreshOrders, isOrdersLoading } = useShop();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return false;
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [savingLogo, setSavingLogo] = useState(false);
  async function updateFooterLogo(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setSavingLogo(true);
    try {
      await saveFooterLogo(file);
      showToast({ title: "Logo del pie actualizado", type: "success" });
    } catch (error) {
      showToast({ title: "No se pudo actualizar el logo", message: error.message, type: "error" });
    } finally {
      setSavingLogo(false);
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem("sexshop_admin_auth");
    supabase?.auth.signOut();
    setIsAuthenticated(false);
    showToast({
      title: "Sesión cerrada",
      message: "Has salido del panel de administración.",
      type: "info"
    });
  };

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const [savedId, setSavedId] = useState(null);
  const handleSaveProduct = async (productData, id) => {
    if (id) {
      await updateCustomProduct(id, productData);
      setSavedId(id);
      showToast({
        title: "Producto actualizado",
        message: `Se guardaron los cambios de "${productData.name}".`,
        type: "success"
      });
    } else {
      await addCustomProduct(productData);
      showToast({
        title: "¡Producto publicado!",
        message: `"${productData.name}" ya está visible en la categoría correspondiente.`,
        type: "success"
      });
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmDelete = window.confirm(`¿Estás seguro de eliminar "${product.name}"?`);
    if (!confirmDelete) return;

    await deleteCustomProduct(product.id);
    showToast({
      title: "Producto eliminado",
      message: `"${product.name}" fue retirado del catálogo.`,
      type: "info"
    });
  };

  const filteredProducts = useMemo(() => {
    return (customProducts || []).filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.material && item.material.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCat = selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [customProducts, searchTerm, selectedCategory]);

  // Solo los pagos confirmados pasan a la lista operativa de solicitudes.
  // Los intentos pendientes/rechazados permanecen en la base de datos como
  // registro, pero no deben confundirse con pedidos listos para preparar.
  const confirmedOrders = orders.filter((order) => order.payment_status === "paid");
  const unconfirmedPaymentCount = orders.length - confirmedOrders.length;
  const pendingOrders = confirmedOrders.filter((order) => order.status === "pending").length;

  useEffect(() => {
    if (isAuthenticated) {
      refreshOrders();
    }
  }, [isAuthenticated, refreshOrders]);

  const orderStatusLabels = {
    pending: "Pendiente",
    contacted: "Contactado",
    completed: "Completado",
    cancelled: "Cancelado",
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={setIsAuthenticated} />;
  }

  return (
    <div className="admin-overview">
      <nav className="overview-nav" aria-label="Secciones del panel">
        <a href="#resumen"><Layers /> Inicio</a>
        <a href="#catalogo"><PackageCheck /> Productos</a>
        <a href="#pedidos"><ClipboardList /> Pedidos</a>
        <a href="#configuracion"><Edit3 /> Configuración</a>
        <a href="#seguridad"><Lock /> Contraseña</a>
      </nav>
      <div className="admin-page" id="resumen">
      {/* Barra Superior de Control */}
      <header className="admin-header">
        <div className="admin-header-brand">
          <div className="admin-header-pill">
            <Sparkles size={14} />
            <span>PANEL DE CONTROL</span>
          </div>
          <h1>¡Hola, Administrador!</h1>
          <p>Gestiona los productos y pedidos de Osadía.</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={handleOpenCreateModal} className="admin-btn admin-btn--primary"><Plus size={18} /> Nuevo producto</button>
          <Link to="/" className="admin-btn admin-btn--ghost" target="_blank">
            <Eye size={16} />
            Ver Tienda
          </Link>
          <button onClick={handleLogout} className="admin-btn admin-btn--danger-ghost">
            <LogOut size={16} />
            Salir
          </button>
        </div>
      </header>



      {/* Banner de Estado de Conexión */}
      {!isSupabaseConfigured && (
        <div className="admin-connection-banner">
          <AlertCircle size={20} />
          <div>
            <strong>Modo Local / Almacenamiento Seguro Activo</strong>
            <span>
              Tus productos se guardan en el navegador. Para sincronizarlos con la nube y el móvil de los clientes, vincula tus credenciales de Supabase en el archivo <code>.env</code>.
            </span>
          </div>
        </div>
      )}

      {/* Tarjetas de Resumen */}
      <section className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Layers size={22} />
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-label">Productos en catálogo</span>
            <span className="admin-stat-value">{customProducts.length}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--highlight">
            <PackageCheck size={22} />
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-label">Categorías del catálogo</span>
            <span className="admin-stat-value">{CATALOG_CATEGORIES.length}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--highlight">
            <ClipboardList size={22} />
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-label">Pedidos pagados</span>
            <span className="admin-stat-value">{confirmedOrders.length}</span>
            <span className="admin-stat-meta">{pendingOrders} por preparar</span>
          </div>
        </div>


      </section>

      <section id="pedidos" className="admin-orders-panel">
        <div className="admin-section-title">
          <div>

            <h2>Solicitudes de clientes</h2>
            <p>Solo aparecen pedidos con el pago aprobado por Mercado Pago.</p>
          </div>
          <div className="admin-orders-actions">
            <span className="admin-orders-count">{confirmedOrders.length} pagados</span>
            <button
              className="admin-btn admin-btn--ghost admin-btn--icon-only"
              onClick={refreshOrders}
              disabled={isOrdersLoading}
              title="Recargar solicitudes"
            >
              <RefreshCw size={16} className={isOrdersLoading ? "spin" : ""} />
            </button>
          </div>
        </div>

        {unconfirmedPaymentCount > 0 && (
          <div className="admin-payment-note">
            <AlertCircle size={16} />
            <span>
              {unconfirmedPaymentCount} {unconfirmedPaymentCount === 1 ? "pedido" : "pedidos"} sin pago aprobado actualmente quedan fuera de esta lista y no deben prepararse.
            </span>
          </div>
        )}

        {confirmedOrders.length === 0 ? (
          <div className="admin-orders-empty">
            <Clock3 size={28} />
            <span>Aún no hay pedidos con el pago confirmado.</span>
          </div>
        ) : (
          <div className="admin-orders-list">
            {confirmedOrders.map((order) => (
              <article className="admin-order-card" key={order.id}>
                <div className="admin-order-main">
                  <div className="admin-order-heading">
                    <strong>{order.id}</strong>
                    <span>{new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.createdAt))}</span>
                  </div>
                  <div className="admin-order-customer">
                    <strong>{order.customer.name}</strong>
                    <span>{order.customer.phone} · {order.customer.email}</span>
                  </div>
                  <div className="admin-order-location">
                    {order.shipping.department}, {order.shipping.city}, {order.shipping.district} · {order.shipping.address}
                  </div>
                  <div className="admin-order-items">
                    {order.items.map((item) => `${item.quantity} × ${item.name}`).join(" · ")}
                  </div>
                  {order.stock_issue && (
                    <p className="admin-order-stock-issue"><strong>Revisa el stock antes de enviar.</strong> {order.stock_issue}</p>
                  )}
                </div>
                <div className="admin-order-side">
                  <strong className="admin-order-total">S/ {Number(order.total).toFixed(2)}</strong>
                  <span className={`admin-order-status admin-order-status--${order.status}`}>
                    {order.status === "completed" && <CheckCircle2 size={13} />}
                    {orderStatusLabels[order.status] || order.status}
                  </span>
                  <select
                    value={order.status}
                    onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                    aria-label={`Estado de ${order.id}`}
                  >
                    {Object.entries(orderStatusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ClaimsPanel />

      {/* Filtros y Buscador */}
      <h2 id="catalogo" className="admin-catalog-title">Catálogo de productos</h2>
      <section className="admin-filter-bar">
        <div className="admin-search-wrapper">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Buscar por nombre, material o etiqueta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="admin-category-filter">
          <Filter size={16} />
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Todas las Categorías</option>
            {CATALOG_CATEGORIES.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>
        </div>

        {refreshProducts && (
          <button 
            className="admin-btn admin-btn--ghost admin-btn--icon-only" 
            onClick={refreshProducts}
            title="Recargar productos"
            disabled={isProductsLoading}
          >
            <RefreshCw size={17} className={isProductsLoading ? "spin" : ""} />
          </button>
        )}
      </section>

      {/* Tabla de Productos */}
      <section className="admin-table-container" data-lenis-prevent>
        {filteredProducts.length === 0 ? (
          <div className="admin-table-empty">
            <Layers size={40} />
            <h3>No se encontraron productos</h3>
            <p>Comienza subiendo el primer artículo fotográfico a tu catálogo.</p>
            <button onClick={handleOpenCreateModal} className="admin-btn admin-btn--primary">
              <Plus size={16} />
              Crear Producto Ahora
            </button>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Nombre & Especificación</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Etiqueta</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const categoryObj = CATALOG_CATEGORIES.find(c => c.id === product.category);
                return (
                  <tr key={product.id} className={savedId === product.id ? "row-just-saved" : undefined} onAnimationEnd={() => { if (savedId === product.id) setSavedId(null); }}>
                    <td>
                      <div className="admin-table-thumb-wrapper">
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="admin-table-thumb"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=200";
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="admin-table-prod-name">{product.name}</div>
                      <div className="admin-table-prod-sub">{product.material || "Estándar"}</div>
                    </td>
                    <td>
                      <span className="admin-table-badge">
                        {categoryObj?.label || product.category}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table-price">S/. {Number(product.price).toFixed(2)}</div>
                      {product.old_price && (
                        <div className="admin-table-oldprice">S/. {Number(product.old_price).toFixed(2)}</div>
                      )}
                    </td>
                    <td>
                      <span className={`admin-stock-pill ${product.stock > 0 ? "in-stock" : "out-of-stock"}`}>
                        {product.stock > 0 ? `${product.stock} un.` : "Agotado"}
                      </span>
                    </td>
                    <td>
                      {product.tag ? (
                        <span className="admin-tag-pill">{product.tag}</span>
                      ) : (
                        <span className="admin-text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <div className="admin-actions-cell">
                        <button 
                          className="admin-action-btn edit" 
                          title="Editar producto"
                          onClick={() => handleOpenEditModal(product)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button 
                          className="admin-action-btn delete" 
                          title="Eliminar producto"
                          onClick={() => handleDeleteProduct(product)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section id="configuracion" className="admin-brand-settings">
        <label className="admin-field-label" htmlFor="footer-logo-file">Actualizar logo del pie de página (PNG, hasta 5 MB)</label>
        <input id="footer-logo-file" type="file" accept="image/png" disabled={savingLogo} onChange={updateFooterLogo} />
      </section>

      <PasswordPanel showToast={showToast} />

      </div>
      {/* Modal de Crear / Editar */}
      <ProductFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
      />
    </div>
  );
}
