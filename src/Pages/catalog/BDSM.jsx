import CatalogTemplate from "../../components/CatalogTemplate";

export const catalogProducts = [];

export default function BDSM() {
  return (
    <CatalogTemplate
      slug="bdsm"
      eyebrow="BDSM"
      title="Control, juego y"
      accentTitle="confianza"
      subtitle="Accesorios suaves y elegantes para explorar nuevas dinámicas en pareja."
      baseProducts={catalogProducts}
    />
  );
}
