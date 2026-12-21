import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function Lenceria() {
  return (
    <CatalogTemplate
      slug="lenceria"
      eyebrow="LENCERÍA"
      title="Sensualidad en"
      accentTitle="cada detalle"
      subtitle="Descubre nuestra colección de lencería y siente la diferencia."
      baseProducts={catalogProducts}
    />
  );
}
