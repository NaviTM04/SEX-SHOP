import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "ofertas-ref-1", name: "Conjunto Encaje Rojo", price: 89.9, old_price: 129.9, rating: 4.8, reviews: 320, cell: 0, color: "rojo", type: "Lencería", sizes: ["S", "M", "L"], discountPct: 30, preview: true },
  { id: "ofertas-ref-2", name: "Body Sensual", price: 74.9, old_price: 99.9, rating: 4.7, reviews: 215, cell: 1, color: "negro", type: "Lencería", sizes: ["S", "M", "L", "XL"], discountPct: 25, preview: true },
  { id: "ofertas-ref-3", name: "Vibrador Premium", price: 199.9, old_price: 249.9, rating: 4.9, reviews: 184, cell: 2, color: "rosa", type: "Juguetes", discountPct: 20, preview: true },
  { id: "ofertas-ref-4", name: "Antifaz Erótico", price: 49.9, old_price: 59.9, rating: 4.8, reviews: 134, cell: 3, color: "negro", type: "BDSM", discountPct: 15, preview: true },
];

export default function Ofertas() {
  return (
    <CatalogTemplate
      slug="ofertas"
      eyebrow="OFERTAS"
      title="Aprovecha nuestras"
      accentTitle="mejores ofertas"
      subtitle="Descuentos especiales por tiempo limitado con total discreción."
      sizes={["S", "M", "L", "XL"]}
      types={["Lencería", "Juguetes", "BDSM"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
