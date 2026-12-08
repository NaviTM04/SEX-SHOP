import { useEffect, useState, useRef } from "react";
import { 
  UploadCloud, 
  X, 
  Sparkles, 
  Check, 
  ArrowLeft,
  Image as ImageIcon,
  Trash2,
  Tag,
  Package
} from "lucide-react";
import "./ProductEditor.css";
import { CATALOG_CATEGORIES, uploadProductImage } from "../../utils/supabase";

const emptyFormData = {
  name: "",
  category: "para-ella",
  price: "",
  old_price: "",
  material: "Silicona médica",
  tag: "NUEVO",
  description: "",
  stock: 10,
  image: ""
};

function getProductFormData(product) {
  if (!product) return emptyFormData;

  return {
    name: product.name ?? "",
    category: product.category ?? "para-ella",
    price: product.price ?? "",
    old_price: product.old_price ?? product.oldPrice ?? "",
    material: product.material ?? "",
    tag: product.tag ?? "",
    description: product.description ?? "",
    stock: product.stock ?? 0,
    image: product.image ?? ""
  };
}

export default function ProductFormModal({ isOpen, onClose, onSave, editingProduct = null }) {
  const [formData, setFormData] = useState(() => getProductFormData(editingProduct));

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(editingProduct?.image || "");
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const nextFormData = getProductFormData(editingProduct);
    setFormData(nextFormData);
    setImageFile(null);
    setImagePreview(nextFormData.image);
    setIsDragging(false);
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  const handleFileSelect = (file) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxFileSize = 5 * 1024 * 1024;
    if (!file || !allowedTypes.includes(file.type)) {
      alert("Solo se permiten imágenes JPG, PNG o WEBP.");
      return;
    }
    if (file.size > maxFileSize) {
      alert("La imagen no puede superar los 5 MB.");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Por favor ingresa el nombre del producto.");
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      alert("Por favor ingresa un precio válido mayor a 0.");
      return;
    }
    if (formData.image && !imageFile) {
      try {
        const imageUrl = new URL(formData.image);
        if (imageUrl.protocol !== "https:") {
          throw new Error("invalid protocol");
        }
      } catch {
        alert("La URL de imagen no es válida.");
        return;
      }
    }

    try {
      setUploading(imageFile ? "Subiendo imagen…" : "Guardando producto…");
      let finalImageUrl = formData.image || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600";

      // Si seleccionó un archivo nuevo, lo subimos
      if (imageFile) {
        finalImageUrl = await uploadProductImage(imageFile);
      }

      const productPayload = {
        ...formData,
        price: Number(formData.price),
        old_price: formData.old_price ? Number(formData.old_price) : null,
        stock: Number(formData.stock) || 0,
        image: finalImageUrl,
        is_active: true
      };

      setUploading("Guardando producto…");
      await onSave(productPayload, editingProduct?.id);
      onClose();
    } catch (err) {
      console.error("Error guardando producto:", err);
      alert(`Error al guardar: ${err.message || "Verifica los datos ingresados"}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div 
        className="admin-modal-card product-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title" 
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <div className="admin-modal-header">
          <span className="editor-wordmark">Osadía<sup>♥</sup></span>
          <div>
            <span className="admin-modal-eyebrow">
              <Sparkles size={13} />
              {editingProduct ? "EDICIÓN DE PRODUCTO" : "NUEVO PRODUCTO"}
            </span>
            <h2 id="editor-title" className="admin-modal-title">
              {editingProduct ? "Editar Producto" : "Publicar Nuevo Producto"}
            </h2>
          </div>
          <button className="admin-modal-close" onClick={onClose} aria-label="Cerrar modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-form">
          {/* Subida de Imagen */}
          <div className="admin-form-section">
            <label className="admin-field-label">Imagen del producto * <small>PNG, JPG o WebP · Máx. 5 MB</small></label>
            <div 
              className={`admin-image-dropzone ${isDragging ? "dragging" : ""} ${imagePreview ? "has-image" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                accept="image/png,image/jpeg,image/webp"
                style={{ display: "none" }}
              />

              {imagePreview ? (
                <div className="admin-image-preview-wrapper">
                  <img src={imagePreview} alt="Vista previa" className="admin-image-preview" />
                  <div className="admin-image-preview-overlay">
                    <UploadCloud size={24} />
                    <span>Hacer clic o arrastrar para cambiar imagen</span>
                  </div>
                </div>
              ) : (
                <div className="admin-image-placeholder">
                  <div className="admin-image-icon-bubble">
                    <ImageIcon size={30} />
                  </div>
                  <span className="admin-dropzone-title">Arrastra la fotografía aquí</span>
                  <span className="admin-dropzone-subtitle">o haz clic para explorar tus archivos (PNG, JPG, WEBP)</span>
                </div>
              )}
            </div>

            <div className="editor-upload-actions">
              <button type="button" onClick={() => fileInputRef.current?.click()}><UploadCloud size={17} /> Seleccionar archivo</button>
              {imagePreview && <button type="button" aria-label="Quitar imagen" onClick={() => { setImageFile(null); setImagePreview(""); setFormData(prev => ({ ...prev, image: "" })); fileInputRef.current.value = ""; }}><Trash2 size={17} /></button>}
            </div>
            {/* Opción alternativa de URL directa */}
            <div className="admin-url-alt">
              <span>O pega una URL directa de imagen:</span>
              <input 
                type="url" 
                placeholder="https://ejemplo.com/foto-producto.jpg"
                value={formData.image}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, image: e.target.value }));
                  if (!imageFile) setImagePreview(e.target.value);
                }}
                className="admin-input-text"
              />
            </div>
          </div>

          {/* Datos Generales */}
          <div className="admin-form-grid-2 editor-identity">
            <div className="admin-field-group">
              <label className="admin-field-label">Nombre del Producto *</label>
              <input 
                type="text" 
                placeholder="Ej. Vibrador Luxury Velvet Touch"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="admin-input-text"
                required
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Categoría de Catálogo *</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="admin-select"
                required
              >
                {CATALOG_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-form-grid-3">
            <div className="admin-field-group">
              <label className="admin-field-label">Precio Actual (S/.) *</label>
              <div className="admin-input-icon-group">
                <span className="editor-currency">S/</span>
                <input 
                  type="number" 
                  step="0.10"
                  min="0"
                  placeholder="99.90"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="admin-input-text"
                  required
                />
              </div>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Precio Anterior (Tachado)</label>
              <div className="admin-input-icon-group">
                <span className="editor-currency">S/</span>
                <input 
                  type="number" 
                  step="0.10"
                  min="0"
                  placeholder="129.90 (opcional)"
                  value={formData.old_price}
                  onChange={(e) => setFormData(prev => ({ ...prev, old_price: e.target.value }))}
                  className="admin-input-text"
                />
              </div>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Stock Disponible</label>
              <div className="admin-input-icon-group">
                <Package size={16} />
                <input 
                  type="number" 
                  min="0"
                  placeholder="10"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  className="admin-input-text"
                />
              </div>
            </div>
          </div>

          <div className="admin-form-grid-2">
            <div className="admin-field-group">
              <label className="admin-field-label">Material / Especificación</label>
              <input 
                type="text" 
                placeholder="Ej. Silicona médica líquida hipoalergénica"
                value={formData.material}
                onChange={(e) => setFormData(prev => ({ ...prev, material: e.target.value }))}
                className="admin-input-text"
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Etiqueta Destacada (Tag)</label>
              <div className="admin-input-icon-group">
                <Tag size={16} />
                <input 
                  type="text" 
                  placeholder="Ej. NUEVO, MÁS VENDIDO, OFERTA"
                  value={formData.tag}
                  onChange={(e) => setFormData(prev => ({ ...prev, tag: e.target.value.toUpperCase() }))}
                  className="admin-input-text"
                />
              </div>
            </div>
          </div>

          <div className="admin-field-group">
            <label className="admin-field-label">Descripción Sensorial / Detalles</label>
            <textarea 
              rows={3}
              placeholder="Describe las sensaciones, modos de uso, ergonomía y beneficios..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="admin-textarea"
            />
          </div>

          <div className="admin-modal-actions">
            <button 
              type="button" 
              className="admin-btn admin-btn--secondary"
              onClick={onClose}
              disabled={uploading}
            >
              <ArrowLeft size={16} />
              Cancelar
            </button>
            <button 
              type="submit" 
              className="admin-btn admin-btn--primary"
              disabled={uploading}
            >
              {uploading ? (
                <>{uploading}</>
              ) : (
                <>
                  <Check size={18} />
                  {editingProduct ? "Guardar cambios" : "Publicar en Catálogo"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
