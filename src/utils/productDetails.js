import { parseProductSpecs } from "./productSpecs";

const COLLECTION_LABELS = {
  bdsm: "BDSM",
  cosmetica: "Cosmética Erótica",
  juguetes: "Juguetes",
  lenceria: "Lencería",
  "para-el": "Para Él",
  "para-ella": "Para Ella",
};

export function getProductDescription(product) {
  const suppliedDescription = String(product.description || "").trim();
  if (suppliedDescription) return suppliedDescription;

  const details = `${product.name} ${product.category}`.toLowerCase();
  const name = product.name;

  if (/lencer|encaje|babydoll|corset|medias|batas|body/.test(details)) {
    return `${name} aporta un toque de estilo para hacer especial cada ocasión.`;
  }

  if (/pareja|cartas|dados|juego|kit romántico|para dos/.test(details)) {
    return `Con ${name}, compartan nuevas experiencias y creen momentos especiales.`;
  }

  if (/lubric|aceite|masaje|gel íntimo|crema|espuma|cosmética/.test(details)) {
    return `Haz de ${name} parte de una rutina sensorial y disfruta a tu manera.`;
  }

  if (/bdsm|restricción|esposas|antifaz|sensaciones|sujeción/.test(details)) {
    return `Explora nuevas sensaciones con ${name}, a tu propio ritmo y desde la confianza.`;
  }

  return `Descubre nuevas sensaciones con ${name} y disfruta a tu manera.`;
}

export function getProductSpecs(product) {
  const specs = parseProductSpecs(product.material);
  if (product.type && !specs.some((spec) => spec.label === "Tipo")) {
    specs.push({ kind: "type", label: "Tipo", values: [product.type] });
  }
  if (product.category) {
    specs.push({ kind: "collection", label: "Colección", values: [COLLECTION_LABELS[product.category] || product.category] });
  }
  return specs;
}

export function getProductFromSession(productId) {
  try {
    const storedProduct = sessionStorage.getItem(`sexshop-product-${productId}`);
    return storedProduct ? JSON.parse(storedProduct) : null;
  } catch {
    return null;
  }
}
