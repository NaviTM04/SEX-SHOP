import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Truck } from "lucide-react";
import SnakeApple from "./SnakeApple";
import "./EmptyBag.css";

// Carrito vacío: la bolsa se balancea y la serpiente se enrosca cada vez que se abre.
export default function EmptyBag({ open, onNavigate }) {
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (open) setRun((count) => count + 1);
  }, [open]);

  return (
    <div className="empty-bag">
      <div className="empty-bag-art" key={run} aria-hidden="true">
        <svg viewBox="0 0 260 290">
          <defs>
            <linearGradient id="empty-bag-red" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="rgb(211 0 39)" />
              <stop offset="1" stopColor="rgb(110 0 22)" />
            </linearGradient>
          </defs>
          <ellipse className="empty-bag-shadow" cx="130" cy="277" rx="104" ry="9" />
          <path d="M84 92V62a46 46 0 0 1 92 0v30" fill="none" stroke="rgb(226 178 92)" strokeWidth="7" strokeLinecap="round" />
          <path d="M34 82h192l14 192H20z" fill="url(#empty-bag-red)" />
          <path d="M34 82h192l2 22H32z" fill="rgb(80 0 16 / 45%)" />
          <circle cx="84" cy="93" r="5" fill="rgb(226 178 92)" />
          <circle cx="176" cy="93" r="5" fill="rgb(226 178 92)" />
        </svg>
        <SnakeApple className="empty-bag-snake" />
      </div>
      <h3>Aquí van tus antojos</h3>
      <p>Tu carrito está vacío. Cuando algo te guste, lo guardamos aquí.</p>
      <Link className="empty-bag-cta" to="/categorias" onClick={onNavigate}>Ver el catálogo</Link>
      <ul>
        <li><Truck size={20} strokeWidth={1.6} aria-hidden="true" />Envío gratis desde S/ 150</li>
        <li><Package size={20} strokeWidth={1.6} aria-hidden="true" />Empaque cerrado y sin logos</li>
      </ul>
    </div>
  );
}
