import { useState } from "react";
import { Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { CATALOG_CATEGORIES, isSupabaseConfigured } from "../../utils/supabase";
import { useShop } from "../../context/ShopContext";
import ProductFormModal from "./ProductFormModal";

const soles = (amount) => `S/ ${Number(amount).toFixed(2)}`;
const LOW_STOCK = 5;

function Stock({ amount }) {
  const count = Number(amount) || 0;
  return <span className={`panel-stock${count <= 0 ? " is-out" : count <= LOW_STOCK ? " is-low" : ""}`}>{count <= 0 ? "Agotado" : count <= LOW_STOCK ? `Quedan ${count}` : `${count} en stock`}</span>;
}

export default function ProductsPanel() {
  const { showToast, customProducts, addCustomProduct, updateCustomProduct, deleteCustomProduct, refreshProducts, isProductsLoading } = useShop();
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openModal = (product) => { setEditing(product); setIsModalOpen(true); };

  const save = async (productData, id) => {
    if (id) {
      await updateCustomProduct(id, productData);
      showToast({ title: "Producto actualizado", message: `Se guardaron los cambios de "${productData.name}".`, type: "success" });
    } else {
      await addCustomProduct(productData);
      showToast({ title: "Producto publicado", message: `"${productData.name}" ya está visible en su categoría.`, type: "success" });
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`¿Eliminar "${product.name}"? No podrás recuperarlo.`)) return;
    await deleteCustomProduct(product.id);
    showToast({ title: "Producto eliminado", message: `"${product.name}" ya no está en el catálogo.`, type: "info" });
  };

  const query = term.trim().toLowerCase();
  const list = customProducts.filter((product) =>
    (category === "all" || product.category === category) &&
    [product.name, product.material, product.tag].some((text) => text?.toLowerCase().includes(query)));

  return (
    <>
      <div className="panel-head">
        <div>
          <h1>Productos</h1>
          <p>{list.length} {list.length === 1 ? "producto" : "productos"}</p>
        </div>
        <button type="button" className="panel-btn" onClick={() => openModal(null)}><Plus size={18} /> Nuevo producto</button>
      </div>
      <div className="panel-tools">
        <label className="panel-search"><Search size={18} />
          <input type="search" placeholder="Buscar producto" aria-label="Buscar producto" value={term} onChange={(event) => setTerm(event.target.value)} />
        </label>
        <select aria-label="Categoría" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">Todas las categorías</option>
          {CATALOG_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        {isSupabaseConfigured && (
          <button type="button" className="panel-icon" aria-label="Actualizar productos" title="Actualizar productos" onClick={refreshProducts} disabled={isProductsLoading}>
            <RefreshCw size={18} className={isProductsLoading ? "spin" : ""} />
          </button>
        )}
      </div>
      {list.length === 0 && (
        <div className="panel-empty">
          <strong>{customProducts.length ? "No encontramos ese producto" : "Aún no tienes productos"}</strong>
          <p>{customProducts.length ? "Prueba con otra palabra o elige todas las categorías." : "Agrega el primero con «Nuevo producto»."}</p>
        </div>
      )}
      <ul className="product-grid">
        {list.map((product) => (
          <li key={product.id}>
            <span className="panel-thumb is-photo">{product.image && <img src={product.image} alt="" loading="lazy" onError={(event) => event.currentTarget.remove()} />}</span>
            <strong>{product.name}</strong>
            <small>{CATALOG_CATEGORIES.find((item) => item.id === product.category)?.label || product.category}{product.tag ? `, ${product.tag}` : ""}</small>
            <p>
              <span><b>{soles(product.price)}</b>{product.old_price && <s>{soles(product.old_price)}</s>}</span>
              <Stock amount={product.stock} />
            </p>
            <div>
              <button type="button" className="panel-btn is-quiet" aria-label={`Editar ${product.name}`} onClick={() => openModal(product)}><Pencil size={16} /> Editar</button>
              <button type="button" className="panel-icon" aria-label={`Eliminar ${product.name}`} title="Eliminar" onClick={() => remove(product)}><Trash2 size={18} /></button>
            </div>
          </li>
        ))}
      </ul>
      <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={save} editingProduct={editing} />
    </>
  );
}
