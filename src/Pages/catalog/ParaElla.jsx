import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function ParaElla() {
  return (
    <CatalogTemplate
      slug="para-ella"
      eyebrow="PARA ELLA"
      title="Diseñado para"
      accentTitle="tu placer"
      subtitle="Explora nuestra selección exclusiva pensada para consentirte y disfrutar sin límites."
      baseProducts={catalogProducts}
    />
  );
}
