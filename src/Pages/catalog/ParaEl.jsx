import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "para-el-ref-1", name: "Kit Placer Parejas", price: 149.9, old_price: 189.9, rating: 4.8, reviews: 165, cell: 4, color: "negro", type: "Parejas", preview: true },
  { id: "para-el-ref-2", name: "Aceite Masaje Sensorial", price: 49.9, old_price: 64.9, rating: 4.7, reviews: 112, cell: 8, color: "beige", type: "Cosmética", preview: true },
  { id: "para-el-ref-3", name: "Antifaz Erótico", price: 49.9, old_price: 59.9, rating: 4.8, reviews: 98, cell: 3, color: "negro", type: "BDSM", preview: true },
  { id: "para-el-ref-4", name: "Set Sorpresa Íntima", price: 119.9, old_price: 149.9, rating: 4.9, reviews: 140, cell: 5, color: "rojo", type: "Regalo", preview: true },
];

export default function ParaEl() {
  return (
    <CatalogTemplate
      slug="para-el"
      eyebrow="PARA ÉL"
      title="Intensidad y"
      accentTitle="nuevo nivel"
      subtitle="Productos seleccionados para potenciar la experiencia individual y en pareja."
      sizes={[]}
      types={["Parejas", "Cosmética", "BDSM", "Regalo"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
