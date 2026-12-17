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
  Package,
  Plus
} from "lucide-react";
import "./ProductEditor.css";
import { CATALOG_CATEGORIES, uploadProductImage } from "../../utils/supabase";
import { normalizeProductImages } from "../../utils/productImages";

const MAX_GALLERY_IMAGES = 8;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const emptyFormData = {
  name: "",
  category: "para-ella",
  price: "",
  old_price: "",
  material: "Silicona médica",
  tag: "NUEVO",
  description: "",
  stock: 10,
  image: "",
  images: []
};

function getProductFormData(product) {
  if (!product) return { ...emptyFormData, images: [] };

  return {
    name: product.name ?? "",
    category: product.category ?? "para-ella",
    price: product.price ?? "",
    old_price: product.old_price ?? product.oldPrice ?? "",
    material: product.material ?? "",
    tag: product.tag ?? "",
    description: product.description ?? "",
    stock: product.stock ?? 0,
    image: product.image ?? "",
    images: [...new Set(normalizeProductImages(product.images))]
  };
}

export default function ProductFormModal({ isOpen, onClose, onSave, editingProduct = null }) {
  const [formData, setFormData] = useState(() => getProductFormData(editingProduct));

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(editingProduct?.image || "");
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [isGalleryDragging, setIsGalleryDragging] = useState(false);
  const [galleryUrl, setGalleryUrl] = useState("");
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const galleryFilesRef = useRef([]);

  useEffect(() => {
    galleryFilesRef.current = galleryFiles;
  }, [galleryFiles]);

  useEffect(() => {
    return () => {
      galleryFilesRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    galleryFilesRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    const nextFormData = getProductFormData(editingProduct);
    setFormData(nextFormData);
    setImageFile(null);
    setImagePreview(nextFormData.image);
    setIsDragging(false);
    setGalleryFiles([]);
    setIsGalleryDragging(false);
    setGalleryUrl("");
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

  const handleGallerySelect = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const availableSlots =
      MAX_GALLERY_IMAGES - formData.images.length - galleryFiles.length;

    if (availableSlots <= 0) {
      alert(`Puedes agregar hasta ${MAX_GALLERY_IMAGES} imágenes adicionales.`);
      return;
    }

    const validFiles = [];
    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        alert(`"${file.name}" no es una imagen JPG, PNG o WEBP válida.`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        alert(`"${file.name}" supera los 5 MB permitidos.`);
        continue;
      }
      validFiles.push(file);
    }

    const selectedFiles = validFiles.slice(0, availableSlots);
    if (validFiles.length > availableSlots) {
      alert(`Solo se agregaron ${availableSlots} imágenes (máximo ${MAX_GALLERY_IMAGES}).`);
    }
    if (!selectedFiles.length) return;

    const nextItems = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setGalleryFiles((current) => [...current, ...nextItems]);
  };

  const handleGalleryDrop = (e) => {
    e.preventDefault();
    setIsGalleryDragging(false);
    if (e.dataTransfer.files?.length) {
      handleGallerySelect(e.dataTransfer.files);
    }
  };

  const removeGalleryFile = (index) => {
    const item = galleryFiles[index];
    if (item) URL.revokeObjectURL(item.preview);
    setGalleryFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const removeGalleryUrl = (index) => {
    setFormData((current) => ({
      ...current,
      images: current.images.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleAddGalleryUrl = () => {
    const value = galleryUrl.trim();
    if (!value) return;

    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:") throw new Error("invalid protocol");
    } catch {
      alert("La URL de la galería no es válida. Debe comenzar con https://.");
      return;
    }

    if (formData.images.length + galleryFiles.length >= MAX_GALLERY_IMAGES) {
      alert(`Puedes agregar hasta ${MAX_GALLERY_IMAGES} imágenes adicionales.`);
      return;
    }
    if (formData.images.includes(value)) {
      alert("Esa imagen ya está en la galería.");
      return;
    }

    setFormData((current) => ({ ...current, images: [...current.images, value] }));
    setGalleryUrl("");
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

    for (const url of formData.images) {
      try {
        const galleryUrlValue = new URL(url);
        if (galleryUrlValue.protocol !== "https:") {
          throw new Error("invalid protocol");
        }
      } catch {
        alert("Una de las URLs de la galería no es válida.");
        return;
      }
    }

    try {
      const totalUploads = (imageFile ? 1 : 0) + galleryFiles.length;
      let uploadStep = 0;
      const uploadWithProgress = async (file) => {
        uploadStep += 1;
        setUploading(`Subiendo imagen ${uploadStep} de ${totalUploads}…`);
        return uploadProductImage(file);
      };

      setUploading(totalUploads > 0 ? "Preparando imágenes…" : "Guardando producto…");

      const uploadedGallery = [];
      for (const item of galleryFiles) {
        uploadedGallery.push(await uploadWithProgress(item.file));
      }

      let finalImageUrl =
        formData.image ||
        formData.images[0] ||
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600";

      // Si seleccionó un archivo nuevo para la portada, lo subimos
      if (imageFile) {
        finalImageUrl = await uploadWithProgress(imageFile);
      }

      const galleryImages = [
        ...new Set([...formData.images, ...uploadedGallery].filter(Boolean)),
      ];

      const productPayload = {
        ...formData,
        price: Number(formData.price),
        old_price: formData.old_price ? Number(formData.old_price) : null,
        stock: Number(formData.stock) || 0,
        image: finalImageUrl,
        images: galleryImages,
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

  const galleryCount = formData.images.length + galleryFiles.length;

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
            <label className="admin-field-label">Imagen principal del producto * <small>PNG, JPG o WebP · Máx. 5 MB</small></label>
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

          {/* Galería adicional */}
          <div className="admin-form-section admin-gallery-section">
            <label className="admin-field-label">
              Galería del producto{" "}
              <small>
                Hasta {MAX_GALLERY_IMAGES} imágenes adicionales · se muestran en la ficha y en las flechas del catálogo
              </small>
            </label>

            <div className="admin-gallery-grid">
              {formData.images.map((url, index) => (
                <figure className="admin-gallery-item" key={`${url}-${index}`}>
                  <img src={url} alt={`Imagen adicional ${index + 1}`} />
                  <button
                    type="button"
                    className="admin-gallery-remove"
                    onClick={() => removeGalleryUrl(index)}
                    aria-label={`Quitar imagen adicional ${index + 1}`}
                  >
                    <X size={14} />
                  </button>
                </figure>
              ))}
              {galleryFiles.map((item, index) => (
                <figure className="admin-gallery-item is-new" key={item.preview}>
                  <img src={item.preview} alt={`Nueva imagen ${index + 1}`} />
                  <span className="admin-gallery-new-tag">Nueva</span>
                  <button
                    type="button"
                    className="admin-gallery-remove"
                    onClick={() => removeGalleryFile(index)}
                    aria-label={`Quitar nueva imagen ${index + 1}`}
                  >
                    <X size={14} />
                  </button>
                </figure>
              ))}
            </div>

            <input
              type="file"
              ref={galleryInputRef}
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                handleGallerySelect(e.target.files);
                e.target.value = "";
              }}
              style={{ display: "none" }}
            />

            {galleryCount < MAX_GALLERY_IMAGES ? (
              <div
                className={`admin-gallery-dropzone ${isGalleryDragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsGalleryDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsGalleryDragging(false);
                }}
                onDrop={handleGalleryDrop}
                onClick={() => galleryInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    galleryInputRef.current?.click();
                  }
                }}
              >
                <UploadCloud size={17} />
                <span>Arrastra o selecciona más imágenes ({galleryCount}/{MAX_GALLERY_IMAGES})</span>
              </div>
            ) : (
              <p className="admin-gallery-limit">
                Alcanzaste el máximo de {MAX_GALLERY_IMAGES} imágenes adicionales.
              </p>
            )}

            <div className="admin-url-alt admin-gallery-url">
              <span>O pega una URL directa para agregar a la galería:</span>
              <div className="admin-gallery-url-row">
                <input
                  type="url"
                  placeholder="https://ejemplo.com/foto-extra.jpg"
                  value={galleryUrl}
                  onChange={(e) => setGalleryUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddGalleryUrl();
                    }
                  }}
                  className="admin-input-text"
                />
                <button type="button" onClick={handleAddGalleryUrl}>
                  <Plus size={16} /> Agregar
                </button>
              </div>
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
