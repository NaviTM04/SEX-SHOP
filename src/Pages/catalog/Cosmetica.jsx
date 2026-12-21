import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function Cosmetica() {
  return (
    <CatalogTemplate
      slug="cosmetica"
      eyebrow="COSMÉTICA ERÓTICA"
      title="Despierta cada"
      accentTitle="sentido"
      subtitle="Aceites, lubricantes y aromas pensados para masajes inolvidables."
      baseProducts={catalogProducts}
    />
  );
}
