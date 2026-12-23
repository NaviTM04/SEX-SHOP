export function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

// Productos reales que contienen todas las palabras, primero los más parecidos por nombre.
export function searchProducts(products, query) {
  const text = normalizeText(query).trim();
  const terms = text.split(/\s+/).filter(Boolean);
  if (!terms.length) return [];

  return (products || [])
    .filter((product) => product.is_active !== false)
    .map((product) => {
      const name = normalizeText(product.name);
      const haystack = normalizeText(
        [product.name, product.category, product.material, product.type, product.tag].join(" ")
      );
      if (!terms.every((term) => haystack.includes(term))) return null;
      const score = name === text ? 0 : name.startsWith(text) ? 1 : name.includes(text) ? 2 : 3;
      return { product, score };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || Number(b.product.reviews || 0) - Number(a.product.reviews || 0))
    .map((entry) => entry.product);
}
