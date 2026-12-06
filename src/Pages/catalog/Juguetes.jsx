import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export const fallbackProducts = [
  { id: "juguetes-ref-1", name: "Vibrador Premium", price: 199.9, old_price: 249.9, rating: 4.9, reviews: 260, cell: 2, color: "rosa", type: "Vibradores", preview: true },
  { id: "juguetes-ref-2", name: "Masajeador Personal", price: 129.9, old_price: 159.9, rating: 4.8, reviews: 190, cell: 2, color: "rojo", type: "Estimuladores", preview: true },
  { id: "juguetes-ref-3", name: "Set para Parejas", price: 149.9, old_price: 189.9, rating: 4.8, reviews: 145, cell: 4, color: "negro", type: "Parejas", preview: true },
  { id: "juguetes-ref-4", name: "Kit Sensorial", price: 119.9, old_price: 149.9, rating: 4.7, reviews: 110, cell: 5, color: "rojo", type: "Parejas", preview: true },
];

export default function Juguetes() {
  return (
    <CatalogTemplate
      slug="juguetes"
      eyebrow="JUGUETES"
      title="Explora tus"
      accentTitle="fantasías"
      subtitle="Silicona médica ultra suave, recargables y con envío 100% discreto."
      sizes={[]}
      types={["Vibradores", "Estimuladores", "Parejas"]}
      baseProducts={catalogProducts}
      fallbackProducts={fallbackProducts}
    />
  );
}
