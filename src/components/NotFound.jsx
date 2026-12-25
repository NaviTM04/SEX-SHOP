import { Link } from "react-router-dom";
import SnakeApple from "./SnakeApple";
import "./NotFound.css";

// El cero del 404 es la manzana del logo, con la serpiente enroscándose al entrar.
export default function NotFound() {
  return (
    <section className="not-found">
      <div className="not-found-number" aria-hidden="true">4<SnakeApple />4</div>
      <h1>No encontramos esta página</h1>
      <p>El enlace puede estar mal escrito o la página ya no existe.</p>
      <div className="not-found-actions">
        <Link className="not-found-primary" to="/">Ir al inicio</Link>
        <Link className="not-found-secondary" to="/categorias">Ver categorías</Link>
      </div>
    </section>
  );
}
