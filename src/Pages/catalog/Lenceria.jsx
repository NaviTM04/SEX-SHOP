import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "lenceria-ref-1", name: "Conjunto Encaje Rojo", price: 89.9, old_price: 119.9, rating: 4.8, reviews: 320, cell: 0, color: "rojo", type: "Conjunto", sizes: ["S", "M", "L"], preview: true },
  { id: "lenceria-ref-2", name: "Body Sensual Negro", price: 74.9, old_price: 93.9, rating: 4.7, reviews: 215, cell: 1, color: "negro", type: "Body", sizes: ["S", "M", "L", "XL"], preview: true },
  { id: "lenceria-ref-3", name: "Babydoll Satinado", price: 69.9, old_price: 99.9, rating: 4.9, reviews: 178, cell: 7, color: "rojo", type: "Babydoll", sizes: ["S", "M", "L"], preview: true },
  { id: "lenceria-ref-4", name: "Conjunto Straps Rojo", price: 84.9, old_price: 99.9, rating: 4.7, reviews: 120, cell: 6, color: "rojo", type: "Sexy", sizes: ["S", "M", "XL"], preview: true },
];

export default function Lenceria() {
  return (
    <CatalogTemplate
      slug="lenceria"
      eyebrow="LENCERÍA"
      title="Sensualidad en"
      accentTitle="cada detalle"
      subtitle="Descubre nuestra colección de lencería y siente la diferencia."
      sizes={["S", "M", "L", "XL"]}
      types={["Conjunto", "Body", "Babydoll", "Sexy"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
