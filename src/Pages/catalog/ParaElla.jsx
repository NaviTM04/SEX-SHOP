import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "para-ella-ref-1", name: "Conjunto Encaje Rojo", price: 89.9, old_price: 119.9, rating: 4.8, reviews: 320, cell: 0, color: "rojo", type: "Lencería", sizes: ["S", "M", "L"], preview: true },
  { id: "para-ella-ref-2", name: "Body Sensual Negro", price: 74.9, old_price: 93.9, rating: 4.7, reviews: 215, cell: 1, color: "negro", type: "Lencería", sizes: ["S", "M", "L", "XL"], preview: true },
  { id: "para-ella-ref-3", name: "Vibrador Premium", price: 199.9, old_price: 249.9, rating: 4.9, reviews: 184, cell: 2, color: "rosa", type: "Bienestar", preview: true },
  { id: "para-ella-ref-4", name: "Bata de Satén Roja", price: 89.9, old_price: 119.9, rating: 4.8, reviews: 142, cell: 7, color: "rojo", type: "Sensual", sizes: ["S", "M", "L"], preview: true },
];

export default function ParaElla() {
  return (
    <CatalogTemplate
      slug="para-ella"
      eyebrow="PARA ELLA"
      title="Diseñado para"
      accentTitle="tu placer"
      subtitle="Explora nuestra selección exclusiva pensada para consentirte y disfrutar sin límites."
      sizes={["S", "M", "L", "XL"]}
      types={["Lencería", "Bienestar", "Sensual"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
