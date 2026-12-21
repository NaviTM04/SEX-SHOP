import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="not-found">
      <h1>No encontramos esta página</h1>
      <p>El enlace puede estar mal escrito o la página ya no existe.</p>
      <div className="not-found-actions">
        <Link className="not-found-primary" to="/">Ir al inicio</Link>
        <Link className="not-found-secondary" to="/categorias">Ver categorías</Link>
      </div>
    </section>
  );
}
