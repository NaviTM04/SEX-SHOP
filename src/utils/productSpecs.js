// El inventario guarda todos los datos técnicos en un solo texto separado por
// punto y coma. Aquí se separan y se les pone nombre, sin cambiar los valores.
const MEASURE = /^(?:insertable\s+)?\d+(?:,\d+)?(?:\s*×\s*\d+(?:,\d+)?)?\s*cm(?:\s+de\s+(?:largo|ancho))?$/i;

const RULES = [
  ["insertable", "Largo insertable", /^insertable\b/i, /^insertable\s+/i],
  ["size", "Largo", /cm de largo$/i, /\s+de largo$/i],
  ["size", "Ancho", /cm de ancho$|^ancho\b/i, /\s+de ancho$|^ancho\s+/i],
  ["size", "Medidas", MEASURE],
  ["fit", "Ajuste", /^(talla|ajuste|cintura)\b|^universal$/i, /^(talla|ajuste de)\s+/i],
  ["volume", "Contenido", /^\d+(,\d+)?\s*ml$/i],
  ["weight", "Peso", /\d\s*(kg|g)$/i, /^peso aproximado/i, "aprox."],
  ["box", "Incluye", /^(incluye|pack de|set de)\b|^\d+\s+(tarjetas|cartas|temáticas)|^tablero\b/i, /^incluye\s+/i],
  ["type", "Tipo", /^(juego|dados|arnés|lubricante|doble entrada)\b/i],
  ["power", "Energía", /\b(pilas?|AAA?|usb|recargable|carga)\b/i, /^(funciona con|requiere)\s+/i],
  ["modes", "Funciones", /\b(vibraci|modos|niveles|funciones)/i],
  ["control", "Control", /^control\b/i, /^control\s+/i],
  ["care", "Cuidado", /^(lavable|resistente al agua)$/i],
  ["material", "Material", /silicona|\btp[re]\b|\babs\b|metal|aluminio|\btela\b|\bpu\b|\bpvc\b/i],
  ["color", "Color", /^(negro|blanco|rosa|rosado|dorado|morado|rojo|fucsia|azul)$/i],
  ["brand", "Marca", /^marca\b|^pretty love$/i, /^marca\s+/i],
];

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function parseProductSpecs(text) {
  const specs = [];
  for (const part of String(text || "").split(";").map((piece) => piece.trim()).filter(Boolean)) {
    const [kind, label, , strip, replacement = ""] = RULES.find(([, , test]) => test.test(part)) || ["detail", "Detalle"];
    const value = capitalize(strip ? part.replace(strip, replacement) : part);
    const same = specs.find((spec) => spec.label === label);
    if (same) same.values.push(value);
    else specs.push({ kind, label, values: [value] });
  }
  return specs;
}
