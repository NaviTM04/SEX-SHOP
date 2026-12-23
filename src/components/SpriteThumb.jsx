export default function SpriteThumb({ cell = 0 }) {
  const isDesktop = cell >= 6;
  const x = `${(cell % 3) * 50}%`;
  const y = isDesktop ? "50%" : cell < 3 ? "0%" : "100%";
  return (
    <span
      aria-hidden="true"
      className={`cat-sprite-thumb ${isDesktop ? "cat-sprite-thumb--desktop" : ""}`}
      style={{ "--cell-x": x, "--cell-y": y }}
    />
  );
}
