import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function Ofertas() {
  return (
    <CatalogTemplate
      slug="ofertas"
      eyebrow="OFERTAS"
      title="Aprovecha nuestras"
      accentTitle="mejores ofertas"
      subtitle="Descuentos especiales por tiempo limitado con total discreción."
      baseProducts={catalogProducts}
    />
  );
}
