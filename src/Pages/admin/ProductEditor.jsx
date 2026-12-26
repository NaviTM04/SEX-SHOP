import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ImagePlus, Minus, Plus, X } from "lucide-react";
import ProductShowcaseCard from "../../components/ProductShowcaseCard";
import { useShop } from "../../context/ShopContext";
import { getProductSpecs } from "../../utils/productDetails";
import { getProductImages } from "../../utils/productImages";
import { shrinkPhoto } from "../../utils/shrinkPhoto";
import { CATALOG_CATEGORIES, uploadProductImage } from "../../utils/supabase";
import "../../components/ProductShowcase.css";
import "./ProductEditor.css";

const MAX_PHOTOS = 9;
// Tamaño del archivo original: antes de subirse se achica.
const MAX_MB = 25;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const TAGS = ["NUEVO", "OFERTA", "MÁS VENDIDO"];
const FIELDS = ["name", "category", "price", "old_price", "stock", "material", "tag", "description"];

// Lo escrito sin guardar sobrevive si se cambia de sección o se pulsa «atrás».
const drafts = new Map();

const initialValues = (product) => Object.fromEntries(FIELDS.map((field) => [field, String(product?.[field] ?? "")]));
const initialPhotos = (product) => getProductImages(product).map((src) => ({ src }));
const release = (photo) => { if (photo.file) URL.revokeObjectURL(photo.src); };

function findErrors(values, photos) {
  const errors = {};
  const price = Number(values.price);
  if (!photos.length) errors.photos = "Agrega al menos una foto.";
  if (!values.name.trim()) errors.name = "Escribe el nombre del producto.";
  if (!values.category) errors.category = "Elige una categoría.";
  if (!(price > 0)) errors.price = "Escribe un precio mayor a 0.";
  if (values.old_price && !(Number(values.old_price) > price)) errors.old_price = "Debe ser mayor que el precio actual. Si no hay oferta, déjalo vacío.";
  if (!/^\d+$/.test(values.stock.trim())) errors.stock = "Indica cuántas unidades tienes. Usa 0 si está agotado.";
  return errors;
}

// Al editar solo se envía lo que cambió: así no se pisa el stock que una venta haya descontado mientras tanto.
function buildChanges(product, values, urls) {
  const clean = {
    name: values.name.trim(),
    category: values.category,
    price: Number(values.price),
    old_price: values.old_price ? Number(values.old_price) : null,
    stock: Number(values.stock),
    material: values.material.trim(),
    tag: values.tag.trim(),
    description: values.description.trim(),
  };
  const [image, ...images] = urls;
  if (!product) return { ...clean, image, images, is_active: true };
  const before = initialValues(product);
  const changes = Object.fromEntries(Object.entries(clean).filter(([field]) => values[field] !== before[field]));
  if (urls.join("\n") !== getProductImages(product).join("\n")) Object.assign(changes, { image, images });
  return changes;
}

function Field({ id, label, hint, error, children }) {
  return (
    <div className="editor-field">
      <label htmlFor={`editor-${id}`}>{label}</label>
      {children}
      {(error || hint) && <small id={`editor-${id}-hint`} className={error ? "is-error" : undefined}>{error || hint}</small>}
    </div>
  );
}

export default function ProductEditor({ product: current, onClose }) {
  const { addCustomProduct, updateCustomProduct, showToast } = useShop();
  const key = current?.id ?? "nuevo";
  const [recovered] = useState(() => drafts.get(key));
  // Se compara siempre contra lo que había al empezar a editar.
  const [product] = useState(() => recovered?.product || current);
  const [values, setValues] = useState(() => recovered?.values || initialValues(product));
  const [photos, setPhotos] = useState(() => recovered?.photos || initialPhotos(product));
  const [showErrors, setShowErrors] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [progress, setProgress] = useState("");
  const [link, setLink] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const formRef = useRef(null);

  const isDirty = JSON.stringify([values, photos.map((photo) => photo.src)])
    !== JSON.stringify([initialValues(product), getProductImages(product)]);
  const errors = findErrors(values, photos);
  const shown = (field) => (showErrors || (field === "old_price" && values.price)) ? errors[field] : undefined;

  useEffect(() => {
    if (!isDirty) { drafts.delete(key); return undefined; }
    drafts.set(key, { product, values, photos });
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty, key, product, values, photos]);

  const set = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const control = (field) => ({
    id: `editor-${field}`,
    value: values[field],
    onChange: (event) => set(field, event.target.value),
    "aria-invalid": shown(field) ? true : undefined,
    "aria-describedby": `editor-${field}-hint`,
  });

  const addFiles = (list) => {
    const files = [...list];
    const valid = files.filter((file) => TYPES.includes(file.type) && file.size <= MAX_MB * 1024 * 1024);
    const room = MAX_PHOTOS - photos.length;
    if (valid.length < files.length) setPhotoError(`Algunas fotos no se agregaron: deben ser JPG, PNG o WebP de hasta ${MAX_MB} MB.`);
    else if (valid.length > room) setPhotoError(`Solo caben ${MAX_PHOTOS} fotos por producto.`);
    else setPhotoError("");
    const added = valid.slice(0, room).map((file) => ({ file, src: URL.createObjectURL(file) }));
    setPhotos((current) => [...current, ...added]);
  };

  const addLink = () => {
    const src = link.trim();
    if (!URL.canParse(src) || !src.startsWith("https://")) return setPhotoError("El enlace debe empezar con https://");
    if (photos.some((photo) => photo.src === src)) return setPhotoError("Esa foto ya está agregada.");
    if (photos.length >= MAX_PHOTOS) return setPhotoError(`Solo caben ${MAX_PHOTOS} fotos por producto.`);
    setPhotoError("");
    setPhotos((current) => [...current, { src }]);
    setLink("");
  };

  const removePhoto = (index) => {
    release(photos[index]);
    setPhotos((current) => current.filter((_, position) => position !== index));
  };

  const discard = () => {
    if (isDirty && !window.confirm("¿Salir sin guardar? Se perderán los cambios.")) return;
    photos.forEach(release);
    drafts.delete(key);
    onClose();
  };

  const save = async (event) => {
    event.preventDefault();
    if (progress) return;
    setSaveError("");
    if (Object.keys(errors).length) {
      setShowErrors(true);
      requestAnimationFrame(() => {
        const target = formRef.current.querySelector(errors.photos ? "[data-photo-input]" : "[aria-invalid]");
        target?.focus({ preventScroll: true });
        target?.closest(".editor-field, .editor-section")?.scrollIntoView({ block: "center" });
      });
      return;
    }

    let photoNumber = 0;
    try {
      const pending = photos.filter((photo) => photo.file).length;
      const ready = [];
      let step = 0;
      for (const [index, photo] of photos.entries()) {
        if (!photo.file) { ready.push(photo.src); continue; }
        photoNumber = index + 1;
        setProgress(`Subiendo foto ${++step} de ${pending}…`);
        const src = await uploadProductImage(await shrinkPhoto(photo.file));
        ready.push(src);
        // Queda como subida: si algo falla después, al reintentar no se sube otra vez.
        setPhotos((current) => current.map((item, position) => (position === index ? { src } : item)));
      }
      setProgress("Guardando…");
      const changes = buildChanges(product, values, ready);
      if (!product) await addCustomProduct(changes);
      else if (Object.keys(changes).length) await updateCustomProduct(product.id, changes);
      photos.forEach(release);
      drafts.delete(key);
      showToast({ title: product ? "Cambios guardados" : "Producto publicado", message: values.name.trim(), type: "success" });
      onClose();
    } catch (error) {
      console.error("No se pudo guardar el producto:", error);
      setSaveError(error.code === "unreadable-photo"
        ? `La foto ${photoNumber} está dañada o no se puede leer. Quítala, agrega otra y guarda de nuevo.`
        : "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo; tus cambios siguen aquí.");
      setProgress("");
    }
  };

  const discount = Number(values.old_price) > Number(values.price) && Number(values.price) > 0
    ? Math.round((1 - Number(values.price) / Number(values.old_price)) * 100) : 0;
  const preview = {
    ...values,
    id: product?.id ?? "nuevo",
    name: values.name.trim() || "Nombre del producto",
    price: Number(values.price) || 0,
    image: photos[0]?.src || "",
    images: photos.slice(1).map((photo) => photo.src),
  };
  const specs = getProductSpecs({ material: values.material });
  const actions = (
    <>
      <button type="button" className="panel-btn is-quiet" onClick={discard} disabled={Boolean(progress)}>Cancelar</button>
      <button type="submit" className="panel-btn" disabled={Boolean(progress)}>
        {progress || <><Check size={18} /> {product ? "Guardar cambios" : "Publicar producto"}</>}
      </button>
    </>
  );

  return (
    <form ref={formRef} className="editor" onSubmit={save} noValidate>
      <button type="button" className="panel-link" onClick={discard} disabled={Boolean(progress)}><ArrowLeft size={18} /> Volver a productos</button>
      <div className="panel-head">
        <h1>{product ? "Editar producto" : "Nuevo producto"}</h1>
        <div className="editor-actions">{actions}</div>
      </div>
      {recovered && isDirty && <p className="panel-note">Recuperamos los cambios que no habías guardado.</p>}
      {saveError && <p className="editor-alert" role="alert">{saveError}</p>}

      <div className="editor-layout">
        <div>
          <section
            className={`editor-section${isDragging ? " is-dragging" : ""}`}
            onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false); }}
            onDrop={(event) => { event.preventDefault(); setIsDragging(false); addFiles(event.dataTransfer.files); }}
          >
            <h2>Fotos</h2>
            <ul className="editor-photos">
              {photos.map((photo, index) => (
                <li key={photo.src} className={index === 0 ? "is-cover" : undefined}>
                  <img src={photo.src} alt={`Foto ${index + 1}`} />
                  {index === 0
                    ? <span className="editor-cover">Portada</span>
                    : <button type="button" className="editor-cover" aria-label={`Usar la foto ${index + 1} de portada`} onClick={() => setPhotos([photo, ...photos.filter((item) => item !== photo)])}>Usar de portada</button>}
                  <button type="button" className="editor-remove" aria-label={`Quitar la foto ${index + 1}`} onClick={() => removePhoto(index)}><X size={16} /></button>
                </li>
              ))}
              {photos.length < MAX_PHOTOS && (
                <li className="editor-add">
                  <label>
                    <ImagePlus size={26} /> Agregar fotos
                    <input type="file" data-photo-input multiple accept={TYPES.join(",")} aria-describedby="editor-photos-hint"
                      onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
                  </label>
                </li>
              )}
            </ul>
            <small id="editor-photos-hint" className={photoError || shown("photos") ? "is-error" : undefined} aria-live="polite">
              {photoError || shown("photos") || `JPG, PNG o WebP de hasta ${MAX_MB} MB; las achicamos al guardar. Hasta ${MAX_PHOTOS} fotos.`}
            </small>
            {photos.length < MAX_PHOTOS && (
              <details>
                <summary>Agregar una foto con su enlace</summary>
                <div className="editor-link">
                  <input type="url" aria-label="Enlace de la foto" placeholder="https://" value={link} onChange={(event) => setLink(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addLink(); } }} />
                  <button type="button" className="panel-btn is-quiet" onClick={addLink}>Agregar</button>
                </div>
              </details>
            )}
          </section>

          <section className="editor-section">
            <h2>Información</h2>
            <div className="editor-row">
              <Field id="name" label="Nombre" error={shown("name")}><input type="text" {...control("name")} /></Field>
              <Field id="category" label="Categoría" error={shown("category")}>
                <select {...control("category")}>
                  <option value="" disabled>Elige una categoría</option>
                  {CATALOG_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </Field>
            </div>
            <Field id="description" label="Descripción"><textarea rows={5} {...control("description")} /></Field>
            <Field id="material" label="Características" hint="Separa cada dato con punto y coma. Por ejemplo: Silicona; recargable por USB; negro">
              <input type="text" {...control("material")} />
            </Field>
          </section>

          <section className="editor-section">
            <h2>Precio y stock</h2>
            <div className="editor-row is-three">
              <Field id="price" label="Precio" error={shown("price")}>
                <span className="editor-money"><i>S/</i><input type="number" inputMode="decimal" min="0" step="any" {...control("price")} /></span>
              </Field>
              <Field id="old_price" label="Precio anterior (opcional)" error={shown("old_price")} hint={discount ? `Se mostrará ${discount}% de descuento.` : "Aparece tachado."}>
                <span className="editor-money"><i>S/</i><input type="number" inputMode="decimal" min="0" step="any" {...control("old_price")} /></span>
              </Field>
              <Field id="stock" label="Unidades en stock" error={shown("stock")} hint="Con 0 no se podrá comprar.">
                <span className="editor-stepper">
                  <button type="button" aria-label="Quitar una unidad" onClick={() => set("stock", String(Math.max(0, (Number(values.stock) || 0) - 1)))}><Minus size={18} /></button>
                  <input type="number" inputMode="numeric" min="0" step="1" {...control("stock")} />
                  <button type="button" aria-label="Agregar una unidad" onClick={() => set("stock", String((Number(values.stock) || 0) + 1))}><Plus size={18} /></button>
                </span>
              </Field>
            </div>
          </section>

          <section className="editor-section">
            <h2>Etiqueta</h2>
            <Field id="tag" label="Texto corto (opcional)" hint="Se ve en la página de inicio, cuando el producto no tiene descuento.">
              <input type="text" maxLength={18} {...control("tag")} onChange={(event) => set("tag", event.target.value.toUpperCase())} />
            </Field>
            <div className="editor-tags">
              {TAGS.map((tag) => <button key={tag} type="button" aria-pressed={values.tag === tag} onClick={() => set("tag", values.tag === tag ? "" : tag)}>{tag}</button>)}
            </div>
          </section>
        </div>

        <aside className="editor-preview">
          <h2>Así se verá en la tienda</h2>
          <div className="editor-sheet">
            <div className="vitrina" inert>
              <ProductShowcaseCard product={preview} favorite={false} fallback={<span className="editor-nophoto">Sin foto</span>} onOpen={() => {}} onAdd={() => {}} onToggleFavorite={() => {}} />
            </div>
            {values.description.trim() && <p>{values.description}</p>}
            {specs.length > 0 && <dl>{specs.map((spec, index) => <div key={index}><dt>{spec.label}</dt><dd>{spec.values.join(", ")}</dd></div>)}</dl>}
          </div>
        </aside>
      </div>
      <div className="editor-bar">{actions}</div>
    </form>
  );
}
