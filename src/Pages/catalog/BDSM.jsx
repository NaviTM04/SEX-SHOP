import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "bdsm-ref-1", name: "Antifaz Erótico", price: 49.9, old_price: 59.9, rating: 4.8, reviews: 134, cell: 3, color: "negro", type: "Antifaces", preview: true },
  { id: "bdsm-ref-2", name: "Set Sujeción Satén", price: 89.9, old_price: 115.0, rating: 4.9, reviews: 162, cell: 3, color: "negro", type: "Sujeción", preview: true },
  { id: "bdsm-ref-3", name: "Conjunto Straps Negro", price: 94.9, old_price: 119.9, rating: 4.7, reviews: 95, cell: 6, color: "negro", type: "Arnés", sizes: ["S", "M", "L"], preview: true },
  { id: "bdsm-ref-4", name: "Kit Dominación Suave", price: 149.9, old_price: 189.9, rating: 4.9, reviews: 140, cell: 4, color: "rojo", type: "Kits", preview: true },
];

export default function BDSM() {
  return (
    <CatalogTemplate
      slug="bdsm"
      eyebrow="BDSM"
      title="Control, juego y"
      accentTitle="confianza"
      subtitle="Accesorios suaves y elegantes para explorar nuevas dinámicas en pareja."
      sizes={["S", "M", "L"]}
      types={["Antifaces", "Sujeción", "Arnés", "Kits"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
