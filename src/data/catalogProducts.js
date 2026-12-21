import { catalogProducts as bdsmProducts } from "../Pages/catalog/BDSM";
import { catalogProducts as cosmeticaProducts } from "../Pages/catalog/Cosmetica";
import { catalogProducts as juguetesProducts } from "../Pages/catalog/Juguetes";
import { catalogProducts as lenceriaProducts } from "../Pages/catalog/Lenceria";
import { catalogProducts as ofertasProducts } from "../Pages/catalog/Ofertas";
import { catalogProducts as paraElProducts } from "../Pages/catalog/ParaEl";
import { catalogProducts as paraEllaProducts } from "../Pages/catalog/ParaElla";

export const catalogIndex = [
  ...paraEllaProducts,
  ...paraElProducts,
  ...lenceriaProducts,
  ...juguetesProducts,
  ...cosmeticaProducts,
  ...bdsmProducts,
  ...ofertasProducts,
];

function normalizeName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
}

// El mismo producto puede aparecer en varios catálogos: se indexa una sola vez por nombre.
export const allCatalogProducts = catalogIndex.filter(
  (product, index, products) =>
    products.findIndex((candidate) => normalizeName(candidate.name) === normalizeName(product.name)) === index
);
