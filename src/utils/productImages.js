// Normaliza las imágenes adicionales de un producto.
// La BD puede devolver un array (JSONB) o, en datos antiguos, un string JSON.
export function normalizeProductImages(value) {
  if (Array.isArray(value)) {
    return value
      .map((url) => (typeof url === "string" ? url.trim() : ""))
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    const trimmed = value.trim();

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return normalizeProductImages(parsed);
      } catch {
        return [];
      }
    }
  }

  return [];
}

// Devuelve la imagen principal + galería, sin duplicados ni valores vacíos.
export function getProductImages(product) {
  if (!product) return [];

  const urls = [
    product.image,
    ...normalizeProductImages(product.images),
  ]
    .map((url) => (typeof url === "string" ? url.trim() : ""))
    .filter(Boolean);

  return [...new Set(urls)];
}
