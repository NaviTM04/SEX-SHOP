import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function Juguetes() {
  return (
    <CatalogTemplate
      slug="juguetes"
      eyebrow="JUGUETES"
      title="Explora tus"
      accentTitle="fantasías"
      subtitle="Vibradores, estimuladores y más, con envío 100% discreto."
      baseProducts={catalogProducts}
    />
  );
}
