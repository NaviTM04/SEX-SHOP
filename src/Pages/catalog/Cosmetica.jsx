import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "cosmetica-ref-1", name: "Aceite de Masaje Cálido", price: 54.9, old_price: 69.9, rating: 4.9, reviews: 154, cell: 8, color: "beige", type: "Aceites", preview: true },
  { id: "cosmetica-ref-2", name: "Gel Lubricante Íntimo", price: 39.9, old_price: 49.9, rating: 4.8, reviews: 210, cell: 8, color: "blanco", type: "Lubricantes", preview: true },
  { id: "cosmetica-ref-3", name: "Bruma Corporal Vainilla", price: 64.9, old_price: 79.9, rating: 4.7, reviews: 89, cell: 4, color: "rosa", type: "Aromas", preview: true },
  { id: "cosmetica-ref-4", name: "Kit Spa Sensorial", price: 109.9, old_price: 139.9, rating: 4.9, reviews: 122, cell: 5, color: "rojo", type: "Sets", preview: true },
];

export default function Cosmetica() {
  return (
    <CatalogTemplate
      slug="cosmetica-erotica"
      eyebrow="COSMÉTICA ERÓTICA"
      title="Despierta cada"
      accentTitle="sentido"
      subtitle="Aceites, lubricantes y aromas pensados para masajes inolvidables."
      sizes={[]}
      types={["Aceites", "Lubricantes", "Aromas", "Sets"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
