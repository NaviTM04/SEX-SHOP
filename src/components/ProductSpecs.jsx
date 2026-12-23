import { Activity, Award, BatteryCharging, Droplets, Gamepad2, Info, Layers, Package, Palette, Ruler, Scale, Scaling, Shapes, SlidersHorizontal, Tag, Waves } from "lucide-react";

const ICONS = {
  box: Package,
  brand: Award,
  care: Waves,
  collection: Tag,
  color: Palette,
  control: Gamepad2,
  detail: Info,
  fit: SlidersHorizontal,
  insertable: Ruler,
  material: Layers,
  modes: Activity,
  power: BatteryCharging,
  size: Scaling,
  type: Shapes,
  volume: Droplets,
  weight: Scale,
};

const SWATCHES = {
  azul: "rgb(38 84 160)",
  blanco: "rgb(255 255 255)",
  dorado: "rgb(201 162 74)",
  fucsia: "rgb(214 28 120)",
  morado: "rgb(116 58 150)",
  negro: "rgb(20 20 20)",
  rojo: "rgb(207 0 30)",
  rosa: "rgb(244 143 177)",
  rosado: "rgb(244 143 177)",
};

// Los kits enumeran sus piezas: con cuatro o más se muestran una por una.
function kitPieces(spec, value) {
  if (spec.kind !== "box") return null;
  const pieces = value.split(/,\s+|\s+y\s+/);
  return pieces.length > 3 ? pieces : null;
}

export default function ProductSpecs({ specs }) {
  return (
    <dl className="pd-specs">
      {specs.map((spec) => {
        const Icon = ICONS[spec.kind] || Info;
        return (
          <div key={spec.label}>
            <dt><Icon size={19} strokeWidth={1.7} aria-hidden="true" />{spec.label}</dt>
            <dd>
              {spec.values.map((value) => {
                const pieces = kitPieces(spec, value);
                const swatch = spec.kind === "color" && SWATCHES[value.toLowerCase()];
                return pieces ? (
                  <ul key={value}>
                    {pieces.map((piece) => <li key={piece}>{piece.charAt(0).toUpperCase() + piece.slice(1)}</li>)}
                  </ul>
                ) : (
                  <span key={value}>
                    {swatch && <i style={{ background: swatch }} aria-hidden="true" />}
                    {value}
                  </span>
                );
              })}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
