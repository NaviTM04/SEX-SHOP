import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SnakeApple from "./SnakeApple";
import "./Favorites.css";

const HEART = "M140 236C64 186 22 146 22 92 22 54 50 28 83 28c24 0 45 13 57 36 12-23 33-36 57-36 33 0 61 26 61 64 0 54-42 94-118 144Z";
const TRIM = "M140 220C74 176 36 140 36 93c0-31 22-51 48-51 23 0 43 14 56 42 13-28 33-42 56-42 26 0 48 20 48 51 0 47-38 83-104 127Z";

// Sin favoritos: una caja en forma de corazón, pareja de la bolsa del carrito vacío.
export default function EmptyHeart({ open = true, onNavigate }) {
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (open) setRun((count) => count + 1);
  }, [open]);

  return (
    <div className="empty-heart">
      <div className="empty-heart-art" key={run} aria-hidden="true">
        <svg viewBox="0 0 280 260">
          <defs>
            <linearGradient id="empty-heart-red" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="rgb(220 0 42)" />
              <stop offset="1" stopColor="rgb(110 0 22)" />
            </linearGradient>
          </defs>
          <ellipse className="empty-heart-shadow" cx="140" cy="248" rx="80" ry="8" />
          <path transform="translate(0 11)" fill="rgb(74 0 15)" d={HEART} />
          <path fill="url(#empty-heart-red)" d={HEART} />
          <path fill="none" stroke="rgb(226 178 92)" strokeWidth="3" d={TRIM} />
        </svg>
        <SnakeApple className="empty-heart-snake" />
      </div>
      <h2>Guarda lo que te tiente</h2>
      <p>Toca el corazón de un producto y te lo cuidamos aquí, solo para ti.</p>
      <Link className="fav-cta" to="/categorias" onClick={onNavigate}>Ver el catálogo</Link>
    </div>
  );
}
