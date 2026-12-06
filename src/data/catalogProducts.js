import { catalogProducts as bdsmProducts, fallbackProducts as bdsmFallbackProducts } from "../Pages/catalog/BDSM";
import { catalogProducts as cosmeticaProducts, fallbackProducts as cosmeticaFallbackProducts } from "../Pages/catalog/Cosmetica";
import { catalogProducts as juguetesProducts, fallbackProducts as juguetesFallbackProducts } from "../Pages/catalog/Juguetes";
import { catalogProducts as lenceriaProducts, fallbackProducts as lenceriaFallbackProducts } from "../Pages/catalog/Lenceria";
import { catalogProducts as ofertasProducts, fallbackProducts as ofertasFallbackProducts } from "../Pages/catalog/Ofertas";
import { catalogProducts as paraElProducts, fallbackProducts as paraElFallbackProducts } from "../Pages/catalog/ParaEl";
import { catalogProducts as paraEllaProducts, fallbackProducts as paraEllaFallbackProducts } from "../Pages/catalog/ParaElla";

export const catalogIndex = [
  ...paraEllaProducts,
  ...paraEllaFallbackProducts,
  ...paraElProducts,
  ...paraElFallbackProducts,
  ...lenceriaProducts,
  ...lenceriaFallbackProducts,
  ...juguetesProducts,
  ...juguetesFallbackProducts,
  ...cosmeticaProducts,
  ...cosmeticaFallbackProducts,
  ...bdsmProducts,
  ...bdsmFallbackProducts,
  ...ofertasProducts,
  ...ofertasFallbackProducts,
];

function normalizeName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
}

// El mismo producto de referencia aparece en varios catálogos: se indexa una sola vez por nombre.
export const allCatalogProducts = catalogIndex.filter(
  (product, index, products) =>
    products.findIndex((candidate) => normalizeName(candidate.name) === normalizeName(product.name)) === index
);
