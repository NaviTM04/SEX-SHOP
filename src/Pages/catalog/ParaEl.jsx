import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function ParaEl() {
  return (
    <CatalogTemplate
      slug="para-el"
      eyebrow="PARA ÉL"
      title="Intensidad y"
      accentTitle="nuevo nivel"
      subtitle="Productos seleccionados para potenciar la experiencia individual y en pareja."
      baseProducts={catalogProducts}
    />
  );
}
